import Storage "mo:caffeineai-object-storage/Storage";
import Common "common";

module {
  public type PostStatus = { #draft; #published };

  public type PostRole = { #owner; #admin; #viewer };

  public type BlogPost = {
    id : Common.PostId;
    title : Text;
    content : Text;
    authorId : Common.UserId;
    tags : [Text];
    photos : [Storage.ExternalBlob];
    status : PostStatus;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    var viewCount : Nat;
    var likeCount : Nat;
  };

  public type BlogPostPublic = {
    id : Common.PostId;
    title : Text;
    content : Text;
    authorId : Text;
    tags : [Text];
    photos : [Storage.ExternalBlob];
    status : PostStatus;
    createdAt : Common.Timestamp;
    updatedAt : Common.Timestamp;
    viewCount : Nat;
    likeCount : Nat;
  };

  public type Comment = {
    id : Common.CommentId;
    postId : Common.PostId;
    authorId : Common.UserId;
    content : Text;
    parentCommentId : ?Common.CommentId;
    createdAt : Common.Timestamp;
  };

  public type UserProfile = {
    displayName : Text;
    role : PostRole;
    joinedAt : Common.Timestamp;
  };

  public type CreatePostInput = {
    title : Text;
    content : Text;
    tags : [Text];
    photos : [Storage.ExternalBlob];
    status : PostStatus;
  };

  public type UpdatePostInput = {
    title : Text;
    content : Text;
    tags : [Text];
    photos : [Storage.ExternalBlob];
    status : PostStatus;
  };

  public type AddCommentInput = {
    postId : Common.PostId;
    content : Text;
    parentCommentId : ?Common.CommentId;
  };

  public type ListPostsFilter = {
    tag : ?Text;
    search : ?Text;
    status : ?PostStatus;
    page : Nat;
    pageSize : Nat;
    sortBy : { #newest; #oldest; #mostViewed; #mostLiked };
  };

  public type BulkAction = { #publish; #unpublish; #delete };

  public type AssignRoleInput = {
    user : Common.UserId;
    role : PostRole;
  };

  public type ActivityEvent = {
    eventType   : Text;
    actorName   : Text;
    targetTitle : Text;
    timestamp   : Int;
  };

  public type AdminStats = {
    totalPosts     : Nat;
    publishedPosts : Nat;
    draftPosts     : Nat;
    totalUsers     : Nat;
    totalComments  : Nat;
  };
};
