import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import BlogLib "../lib/blog-forum";
import Types "../types/blog-forum";
import Common "../types/common";

mixin (
  accessControlState : AccessControl.AccessControlState,
  posts     : BlogLib.PostsMap,
  comments  : BlogLib.CommentsMap,
  profiles  : BlogLib.ProfilesMap,
  likes     : BlogLib.LikesMap,
  nextPostId    : { var value : Nat },
  nextCommentId : { var value : Nat },
  activityFeed  : List.List<Types.ActivityEvent>,
) {

  // ── Profile ──────────────────────────────────────────────────────────────

  public shared ({ caller }) func getCallerUserProfile() : async ?Types.UserProfile {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: login required");
    };
    profiles.get(caller);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : Types.UserProfile) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: login required");
    };
    // Preserve existing role — callers cannot self-assign role
    let existingRole : Types.PostRole = switch (profiles.get(caller)) {
      case (?p) p.role;
      case null {
        // First registered user becomes owner
        if (profiles.size() == 0) #owner else #viewer;
      };
    };
    let saved : Types.UserProfile = {
      profile with
      role = existingRole;
    };
    profiles.add(caller, saved);
  };

  public query ({ caller }) func getUserProfile(user : Common.UserId) : async ?Types.UserProfile {
    profiles.get(user);
  };

  // ── Protected post mutations (owner/admin only) ───────────────────────────

  public shared ({ caller }) func createPost(input : Types.CreatePostInput) : async Common.PostId {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can create posts");
    };
    let id = nextPostId.value;
    nextPostId.value += 1;
    ignore BlogLib.createPost(posts, id, caller, input);
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    BlogLib.recordActivity(activityFeed, "post_created", actorName, input.title);
    id;
  };

  public shared ({ caller }) func updatePost(id : Common.PostId, input : Types.UpdatePostInput) : async () {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can update posts");
    };
    BlogLib.updatePost(posts, id, caller, input);
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    BlogLib.recordActivity(activityFeed, "post_updated", actorName, input.title);
  };

  public shared ({ caller }) func deletePost(id : Common.PostId) : async () {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can delete posts");
    };
    let title = BlogLib.resolvePostTitle(posts, id);
    BlogLib.deletePost(posts, comments, likes, id);
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    BlogLib.recordActivity(activityFeed, "post_deleted", actorName, title);
  };

  public shared ({ caller }) func publishPost(id : Common.PostId) : async () {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can publish posts");
    };
    let title = BlogLib.resolvePostTitle(posts, id);
    BlogLib.publishPost(posts, id);
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    BlogLib.recordActivity(activityFeed, "post_published", actorName, title);
  };

  // ── Public queries ────────────────────────────────────────────────────────

  public query ({ caller }) func listPosts(filter : Types.ListPostsFilter) : async [Types.BlogPostPublic] {
    let callerIsAdmin = BlogLib.isAdminOrOwner(profiles, caller);
    BlogLib.listPosts(posts, filter, callerIsAdmin);
  };

  // getPost increments viewCount — must be an update call
  public shared ({ caller }) func getPost(id : Common.PostId) : async ?Types.BlogPostPublic {
    BlogLib.getPost(posts, id);
  };

  public query func listComments(postId : Common.PostId) : async [Types.Comment] {
    BlogLib.listComments(comments, postId);
  };

  // ── Authenticated mutations ────────────────────────────────────────────────

  public shared ({ caller }) func addComment(input : Types.AddCommentInput) : async Common.CommentId {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: login required to comment");
    };
    let id = nextCommentId.value;
    nextCommentId.value += 1;
    ignore BlogLib.addComment(comments, id, caller, input);
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    let postTitle = BlogLib.resolvePostTitle(posts, input.postId);
    BlogLib.recordActivity(activityFeed, "comment_added", actorName, postTitle);
    id;
  };

  public shared ({ caller }) func toggleLike(postId : Common.PostId) : async Bool {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: login required to like posts");
    };
    BlogLib.toggleLike(posts, likes, postId, caller);
  };

  // ── Admin endpoints ───────────────────────────────────────────────────────

  public query ({ caller }) func listUsers() : async [(Common.UserId, Types.UserProfile)] {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can list users");
    };
    BlogLib.listUsers(profiles);
  };

  public shared ({ caller }) func assignRole(input : Types.AssignRoleInput) : async () {
    // Only owner can assign roles
    let callerRole : ?Types.PostRole = switch (profiles.get(caller)) {
      case (?p) ?p.role;
      case null null;
    };
    switch (callerRole) {
      case (?(#owner)) {};
      case _ Runtime.trap("Unauthorized: only owner can assign roles");
    };
    // Cannot assign owner role
    if (input.role != #owner) {
      BlogLib.assignRole(profiles, input.user, input.role);
      let actorName   = BlogLib.resolveDisplayName(profiles, caller);
      let targetName  = BlogLib.resolveDisplayName(profiles, input.user);
      BlogLib.recordActivity(activityFeed, "role_assigned", actorName, targetName);
    } else {
      Runtime.trap("Cannot assign owner role");
    };
  };

  public shared ({ caller }) func bulkPostAction(ids : [Common.PostId], action : Types.BulkAction) : async () {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can perform bulk actions");
    };
    let actorName = BlogLib.resolveDisplayName(profiles, caller);
    let eventType : Text = switch (action) {
      case (#publish)   "post_published";
      case (#unpublish) "post_updated";
      case (#delete)    "post_deleted";
    };
    for (id in ids.values()) {
      let title = BlogLib.resolvePostTitle(posts, id);
      switch (action) {
        case (#publish)   BlogLib.publishPost(posts, id);
        case (#unpublish) BlogLib.unpublishPost(posts, id);
        case (#delete)    BlogLib.deletePost(posts, comments, likes, id);
      };
      BlogLib.recordActivity(activityFeed, eventType, actorName, title);
    };
  };

  // ── Delete comment (admin/owner only) ────────────────────────────────────

  public shared ({ caller }) func deleteComment(commentId : Common.CommentId) : async () {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can delete comments");
    };
    BlogLib.deleteComment(comments, commentId);
  };

  // ── Admin stats (admin/owner only) ────────────────────────────────────────

  public query ({ caller }) func getAdminStats() : async Types.AdminStats {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can view stats");
    };
    BlogLib.getAdminStats(posts, comments, profiles);
  };

  // ── Activity feed (admin/owner only) ─────────────────────────────────────

  public query ({ caller }) func getActivityFeed() : async [Types.ActivityEvent] {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can view activity feed");
    };
    BlogLib.getActivityFeed(activityFeed);
  };

  // ── Full notification inbox (admin/owner only) ────────────────────────────

  public query ({ caller }) func getAllNotifications() : async [Types.ActivityEvent] {
    if (not BlogLib.isAdminOrOwner(profiles, caller)) {
      Runtime.trap("Unauthorized: only owner or admin can view notifications");
    };
    BlogLib.getAllNotifications(activityFeed);
  };

  // ── Sample data seeding (idempotent) ─────────────────────────────────────

  public shared func seedSampleData() : async () {
    if (posts.size() > 0) { return };
    let (newPid, newCid) = BlogLib.seedSampleData(
      posts, comments, profiles, nextPostId.value, nextCommentId.value
    );
    nextPostId.value    := newPid;
    nextCommentId.value := newCid;
  };
};
