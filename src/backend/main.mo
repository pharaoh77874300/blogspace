import Map "mo:core/Map";
import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import BlogForumMixin "mixins/blog-forum-api";
import BlogLib "lib/blog-forum";
import Types "types/blog-forum";

actor {
  // ── Authorization ──────────────────────────────────────────────────────────
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── Object storage ─────────────────────────────────────────────────────────
  include MixinObjectStorage();

  // ── Blog forum state ───────────────────────────────────────────────────────
  let posts     : BlogLib.PostsMap    = Map.empty();
  let comments  : BlogLib.CommentsMap = Map.empty();
  let profiles  : BlogLib.ProfilesMap = Map.empty();
  let likes     : BlogLib.LikesMap    = Map.empty();

  var _nextPostId    : Nat = 0;
  var _nextCommentId : Nat = 0;

  let nextPostId    = { var value = _nextPostId };
  let nextCommentId = { var value = _nextCommentId };

  let activityFeed : List.List<Types.ActivityEvent> = List.empty();

  // ── Blog forum API ─────────────────────────────────────────────────────────
  include BlogForumMixin(
    accessControlState,
    posts,
    comments,
    profiles,
    likes,
    nextPostId,
    nextCommentId,
    activityFeed,
  );
};
