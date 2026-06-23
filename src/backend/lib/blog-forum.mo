import Map "mo:core/Map";
import List "mo:core/List";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Types "../types/blog-forum";
import Common "../types/common";

module {
  // ── State aliases ──────────────────────────────────────────────────────────
  public type PostsMap     = Map.Map<Common.PostId, Types.BlogPost>;
  public type CommentsMap  = Map.Map<Common.CommentId, Types.Comment>;
  public type ProfilesMap  = Map.Map<Common.UserId, Types.UserProfile>;
  public type LikesMap     = Map.Map<Common.PostId, Set.Set<Common.UserId>>;

  // ── Conversion ─────────────────────────────────────────────────────────────
  public func toPublic(post : Types.BlogPost) : Types.BlogPostPublic {
    {
      id        = post.id;
      title     = post.title;
      content   = post.content;
      authorId  = post.authorId.toText();
      tags      = post.tags;
      photos    = post.photos;
      status    = post.status;
      createdAt = post.createdAt;
      updatedAt = post.updatedAt;
      viewCount = post.viewCount;
      likeCount = post.likeCount;
    };
  };

  // ── Post operations ────────────────────────────────────────────────────────
  public func createPost(
    posts  : PostsMap,
    nextId : Nat,
    author : Common.UserId,
    input  : Types.CreatePostInput,
  ) : Common.PostId {
    let id = nextId;
    let now = Time.now();
    let post : Types.BlogPost = {
      id;
      title     = input.title;
      content   = input.content;
      authorId  = author;
      tags      = input.tags;
      photos    = input.photos;
      status    = input.status;
      createdAt = now;
      updatedAt = now;
      var viewCount = 0;
      var likeCount = 0;
    };
    posts.add(id, post);
    id;
  };

  public func updatePost(
    posts  : PostsMap,
    id     : Common.PostId,
    _caller : Common.UserId,
    input  : Types.UpdatePostInput,
  ) {
    switch (posts.get(id)) {
      case null {};
      case (?post) {
        let updated : Types.BlogPost = {
          id        = post.id;
          authorId  = post.authorId;
          createdAt = post.createdAt;
          var viewCount = post.viewCount;
          var likeCount = post.likeCount;
          title     = input.title;
          content   = input.content;
          tags      = input.tags;
          photos    = input.photos;
          status    = input.status;
          updatedAt = Time.now();
        };
        posts.add(id, updated);
      };
    };
  };

  public func deletePost(
    posts    : PostsMap,
    comments : CommentsMap,
    likes    : LikesMap,
    id       : Common.PostId,
  ) {
    posts.remove(id);
    likes.remove(id);
    // Remove all comments for this post
    let toRemove = List.empty<Common.CommentId>();
    for ((cid, comment) in comments.entries()) {
      if (comment.postId == id) {
        toRemove.add(cid);
      };
    };
    for (cid in toRemove.values()) {
      comments.remove(cid);
    };
  };

  public func publishPost(posts : PostsMap, id : Common.PostId) {
    switch (posts.get(id)) {
      case null {};
      case (?post) {
        let updated : Types.BlogPost = {
          id        = post.id;
          authorId  = post.authorId;
          title     = post.title;
          content   = post.content;
          tags      = post.tags;
          photos    = post.photos;
          createdAt = post.createdAt;
          var viewCount = post.viewCount;
          var likeCount = post.likeCount;
          status    = #published;
          updatedAt = Time.now();
        };
        posts.add(id, updated);
      };
    };
  };

  public func unpublishPost(posts : PostsMap, id : Common.PostId) {
    switch (posts.get(id)) {
      case null {};
      case (?post) {
        let updated : Types.BlogPost = {
          id        = post.id;
          authorId  = post.authorId;
          title     = post.title;
          content   = post.content;
          tags      = post.tags;
          photos    = post.photos;
          createdAt = post.createdAt;
          var viewCount = post.viewCount;
          var likeCount = post.likeCount;
          status    = #draft;
          updatedAt = Time.now();
        };
        posts.add(id, updated);
      };
    };
  };

  public func getPost(
    posts : PostsMap,
    id    : Common.PostId,
  ) : ?Types.BlogPostPublic {
    switch (posts.get(id)) {
      case null null;
      case (?post) {
        post.viewCount += 1;
        ?toPublic(post);
      };
    };
  };

  public func listPosts(
    posts          : PostsMap,
    filter         : Types.ListPostsFilter,
    callerIsAdmin  : Bool,
  ) : [Types.BlogPostPublic] {
    let page     = filter.page;
    let pageSize = filter.pageSize;
    let start    = page * pageSize;

    // Collect matching posts
    let matched = List.empty<Types.BlogPost>();
    for ((_, post) in posts.entries()) {
      // Status filter: non-admins only see published
      let statusOk = switch (filter.status) {
        case (?s) post.status == s;
        case null {
          if (callerIsAdmin) true
          else post.status == #published;
        };
      };
      if (statusOk) {
        // Tag filter
        let tagOk = switch (filter.tag) {
          case null true;
          case (?t)  post.tags.find(func(tag) { tag == t }) != null;
        };
        // Search filter (title + content)
        let searchOk = switch (filter.search) {
          case null true;
          case (?term) {
            let lower = term.toLower();
            post.title.toLower().contains(#text lower) or
            post.content.toLower().contains(#text lower);
          };
        };
        if (tagOk and searchOk) {
          matched.add(post);
        };
      };
    };

    // Sort
    let sorted = matched.sort(
      func(a : Types.BlogPost, b : Types.BlogPost) : Order.Order {
        switch (filter.sortBy) {
          case (#newest)    {
            if (a.createdAt > b.createdAt) #less
            else if (a.createdAt < b.createdAt) #greater
            else #equal;
          };
          case (#oldest)    {
            if (a.createdAt < b.createdAt) #less
            else if (a.createdAt > b.createdAt) #greater
            else #equal;
          };
          case (#mostViewed) {
            if (a.viewCount > b.viewCount) #less
            else if (a.viewCount < b.viewCount) #greater
            else #equal;
          };
          case (#mostLiked) {
            if (a.likeCount > b.likeCount) #less
            else if (a.likeCount < b.likeCount) #greater
            else #equal;
          };
        };
      }
    );

    // Paginate and convert
    sorted.values()
      |> _.drop(start)
      |> _.take(pageSize)
      |> _.map(toPublic)
      |> _.toArray();
  };

  // ── Comment operations ─────────────────────────────────────────────────────
  public func addComment(
    comments : CommentsMap,
    nextId   : Nat,
    caller   : Common.UserId,
    input    : Types.AddCommentInput,
  ) : Common.CommentId {
    let id = nextId;
    let comment : Types.Comment = {
      id;
      postId          = input.postId;
      authorId        = caller;
      content         = input.content;
      parentCommentId = input.parentCommentId;
      createdAt       = Time.now();
    };
    comments.add(id, comment);
    id;
  };

  public func listComments(
    comments : CommentsMap,
    postId   : Common.PostId,
  ) : [Types.Comment] {
    comments.values()
      |> _.filter(func(c : Types.Comment) : Bool { c.postId == postId })
      |> _.toArray();
  };

  // ── Like operations ────────────────────────────────────────────────────────
  public func toggleLike(
    posts  : PostsMap,
    likes  : LikesMap,
    postId : Common.PostId,
    caller : Common.UserId,
  ) : Bool {
    let likers = switch (likes.get(postId)) {
      case (?s) s;
      case null {
        let s = Set.empty<Common.UserId>();
        likes.add(postId, s);
        s;
      };
    };
    let nowLiked = if (likers.contains(caller)) {
      likers.remove(caller);
      false;
    } else {
      likers.add(caller);
      true;
    };
    // Update likeCount on post
    switch (posts.get(postId)) {
      case null {};
      case (?post) {
        post.likeCount := likers.size();
      };
    };
    nowLiked;
  };

  // ── Profile / user operations ──────────────────────────────────────────────
  public func getOrCreateProfile(
    profiles    : ProfilesMap,
    caller      : Common.UserId,
    isFirstUser : Bool,
  ) : Types.UserProfile {
    switch (profiles.get(caller)) {
      case (?p) p;
      case null {
        let role : Types.PostRole = if (isFirstUser) #owner else #viewer;
        let profile : Types.UserProfile = {
          displayName = "";
          role;
          joinedAt    = Time.now();
        };
        profiles.add(caller, profile);
        profile;
      };
    };
  };

  public func assignRole(
    profiles : ProfilesMap,
    target   : Common.UserId,
    role     : Types.PostRole,
  ) {
    switch (profiles.get(target)) {
      case null {
        let profile : Types.UserProfile = {
          displayName = "";
          role;
          joinedAt    = Time.now();
        };
        profiles.add(target, profile);
      };
      case (?p) {
        profiles.add(target, { p with role });
      };
    };
  };

  public func listUsers(profiles : ProfilesMap) : [(Common.UserId, Types.UserProfile)] {
    profiles.entries() |> _.toArray();
  };

  public func isAdminOrOwner(profiles : ProfilesMap, caller : Common.UserId) : Bool {
    switch (profiles.get(caller)) {
      case null false;
      case (?p) {
        switch (p.role) {
          case (#owner) true;
          case (#admin) true;
          case (#viewer) false;
        };
      };
    };
  };

  // ── Delete comment ─────────────────────────────────────────────────────────
  public func deleteComment(
    comments  : CommentsMap,
    commentId : Common.CommentId,
  ) {
    comments.remove(commentId);
  };

  // ── Admin stats ────────────────────────────────────────────────────────────
  public func getAdminStats(
    posts    : PostsMap,
    comments : CommentsMap,
    profiles : ProfilesMap,
  ) : Types.AdminStats {
    var published : Nat = 0;
    var draft     : Nat = 0;
    for ((_, post) in posts.entries()) {
      switch (post.status) {
        case (#published) published += 1;
        case (#draft)     draft     += 1;
      };
    };
    {
      totalPosts     = posts.size();
      publishedPosts = published;
      draftPosts     = draft;
      totalUsers     = profiles.size();
      totalComments  = comments.size();
    };
  };

  // ── Activity feed helpers ──────────────────────────────────────────────────
  public let ACTIVITY_CAP : Nat = 100;
  public let ACTIVITY_FEED_SIZE : Nat = 10;

  public func recordActivity(
    feed       : List.List<Types.ActivityEvent>,
    eventType  : Text,
    actorName  : Text,
    targetTitle: Text,
  ) {
    let now = Time.now();
    let event : Types.ActivityEvent = {
      eventType;
      actorName;
      targetTitle;
      timestamp = now;
    };
    // Prepend — newest first
    feed.add(event);
    // Keep at most ACTIVITY_CAP events (trim oldest from end)
    if (feed.size() > ACTIVITY_CAP) {
      feed.truncate(ACTIVITY_CAP);
    };
  };

  public func getActivityFeed(feed : List.List<Types.ActivityEvent>) : [Types.ActivityEvent] {
    feed.values()
      |> _.take(ACTIVITY_FEED_SIZE)
      |> _.toArray();
  };

  public func getAllNotifications(feed : List.List<Types.ActivityEvent>) : [Types.ActivityEvent] {
    feed.values()
      |> _.take(ACTIVITY_CAP)
      |> _.toArray();
  };

  public func resolveDisplayName(profiles : ProfilesMap, caller : Common.UserId) : Text {
    switch (profiles.get(caller)) {
      case (?p) {
        if (p.displayName == "") caller.toText() else p.displayName;
      };
      case null caller.toText();
    };
  };

  public func resolvePostTitle(posts : PostsMap, postId : Common.PostId) : Text {
    switch (posts.get(postId)) {
      case (?p) p.title;
      case null "Unknown";
    };
  };

  // ── Bulk operations ────────────────────────────────────────────────────────
  public func bulkPostAction(
    posts    : PostsMap,
    comments : CommentsMap,
    likes    : LikesMap,
    ids      : [Common.PostId],
    action   : Types.BulkAction,
  ) {
    for (id in ids.values()) {
      switch (action) {
        case (#publish)   publishPost(posts, id);
        case (#unpublish) unpublishPost(posts, id);
        case (#delete)    deletePost(posts, comments, likes, id);
      };
    };
  };

  // ── Sample data ────────────────────────────────────────────────────────────
  public func seedSampleData(
    posts         : PostsMap,
    comments      : CommentsMap,
    profiles      : ProfilesMap,
    nextPostId    : Nat,
    nextCommentId : Nat,
  ) : (Nat, Nat) {
    let demoOwner  = Principal.fromText("2vxsx-fae");
    let demoAdmin  = Principal.fromText("aaaaa-aa");

    // Seed profiles
    if (profiles.get(demoOwner) == null) {
      profiles.add(demoOwner, { displayName = "Alice (Owner)"; role = #owner; joinedAt = 0 });
    };
    if (profiles.get(demoAdmin) == null) {
      profiles.add(demoAdmin, { displayName = "Bob (Admin)"; role = #admin; joinedAt = 0 });
    };

    var pid = nextPostId;
    var cid = nextCommentId;

    // Post 1 — published tech post
    let post1 : Types.BlogPost = {
      id        = pid;
      title     = "Welcome to BlogSpace";
      content   = "<p>Welcome to <strong>BlogSpace</strong>! This is our first post. Share your ideas, @mention your friends, and explore great content. <em>Happy blogging!</em></p>";
      authorId  = demoOwner;
      tags      = ["welcome", "announcement"];
      photos    = [];
      status    = #published;
      createdAt = 1_700_000_000_000_000_000;
      updatedAt = 1_700_000_000_000_000_000;
      var viewCount = 42;
      var likeCount = 8;
    };
    posts.add(pid, post1);
    pid += 1;

    // Post 2 — published tech post
    let post2 : Types.BlogPost = {
      id        = pid;
      title     = "Getting Started with the Internet Computer";
      content   = "<p>The Internet Computer is a revolutionary blockchain that runs at web speed. In this post we explore how to build <strong>decentralised apps</strong> that live entirely on-chain.</p><p>Stay tuned for tutorials! @Alice will be covering smart contracts next week.</p>";
      authorId  = demoAdmin;
      tags      = ["tech", "blockchain", "tutorial"];
      photos    = [];
      status    = #published;
      createdAt = 1_700_100_000_000_000_000;
      updatedAt = 1_700_100_000_000_000_000;
      var viewCount = 17;
      var likeCount = 5;
    };
    posts.add(pid, post2);
    pid += 1;

    // Post 3 — published lifestyle post
    let post3 : Types.BlogPost = {
      id        = pid;
      title     = "Tips for Remote Work Productivity";
      content   = "<p>Working from home has become the new normal. Here are our top productivity tips:</p><ul><li>Set a dedicated workspace</li><li>Follow a routine</li><li>Take regular breaks</li></ul><p>Feel free to share your own tips in the comments!</p>";
      authorId  = demoOwner;
      tags      = ["productivity", "remote-work", "lifestyle"];
      photos    = [];
      status    = #published;
      createdAt = 1_700_200_000_000_000_000;
      updatedAt = 1_700_200_000_000_000_000;
      var viewCount = 31;
      var likeCount = 12;
    };
    posts.add(pid, post3);
    pid += 1;

    // Post 4 — draft
    let post4 : Types.BlogPost = {
      id        = pid;
      title     = "Upcoming Feature: Photo Galleries [DRAFT]";
      content   = "<p>We are working on a brand new photo gallery feature. Upload your photos and showcase your creativity. Stay tuned for the official launch!</p>";
      authorId  = demoAdmin;
      tags      = ["feature", "photos"];
      photos    = [];
      status    = #draft;
      createdAt = 1_700_300_000_000_000_000;
      updatedAt = 1_700_300_000_000_000_000;
      var viewCount = 0;
      var likeCount = 0;
    };
    posts.add(pid, post4);
    pid += 1;

    // Post 5 — published community post
    let post5 : Types.BlogPost = {
      id        = pid;
      title     = "Community Spotlight: Best Posts This Month";
      content   = "<p>Every month we highlight the best community contributions. This month's top picks include amazing tutorials, thought-provoking essays, and stunning photo essays. Keep creating — you inspire us all!</p>";
      authorId  = demoOwner;
      tags      = ["community", "spotlight"];
      photos    = [];
      status    = #published;
      createdAt = 1_700_400_000_000_000_000;
      updatedAt = 1_700_400_000_000_000_000;
      var viewCount = 55;
      var likeCount = 20;
    };
    posts.add(pid, post5);
    pid += 1;

    // Sample comments
    let c1 : Types.Comment = {
      id              = cid;
      postId          = 0;
      authorId        = demoAdmin;
      content         = "Great first post! Welcome everyone 🎉";
      parentCommentId = null;
      createdAt       = 1_700_010_000_000_000_000;
    };
    comments.add(cid, c1);
    cid += 1;

    let c2 : Types.Comment = {
      id              = cid;
      postId          = 0;
      authorId        = demoOwner;
      content         = "Thanks @Bob! Glad you're here.";
      parentCommentId = ?0;
      createdAt       = 1_700_020_000_000_000_000;
    };
    comments.add(cid, c2);
    cid += 1;

    let c3 : Types.Comment = {
      id              = cid;
      postId          = 1;
      authorId        = demoOwner;
      content         = "Awesome intro to ICP! Can't wait for the tutorials.";
      parentCommentId = null;
      createdAt       = 1_700_110_000_000_000_000;
    };
    comments.add(cid, c3);
    cid += 1;

    (pid, cid);
  };
};
