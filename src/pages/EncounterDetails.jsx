
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  MapPin,
  Calendar,
  FileText,
  Tag,
  MessageCircle,
  Send,
  Trash2,
} from "lucide-react";

import {
  collection,
  doc,
  getDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import {
  onAuthStateChanged,
  getIdTokenResult,
} from "firebase/auth";

import { db, auth } from "../services/firebase";
import demoEncounters from "../data/encounters";

// FORMAT ENCOUNTER DATE
function formatEncounterDate(date) {
  if (!date) return "Date unavailable";

  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

// FORMAT SUBMISSION DATE
function formatSubmissionDate(timestamp) {
  if (!timestamp) return "Unavailable";

  const date = timestamp.toDate
    ? timestamp.toDate()
    : new Date(timestamp);

  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function EncounterDetails() {
  const { id } = useParams();

  // ENCOUNTER STATE
  const [encounter, setEncounter] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  // AUTHENTICATION STATE
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // COMMENT STATE
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentsError, setCommentsError] = useState("");

  const [newComment, setNewComment] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [deletingComment, setDeletingComment] = useState("");
  const [commentError, setCommentError] = useState("");

  // MONITOR SIGNED-IN ACCOUNT AND DIRECTOR PERMISSIONS
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      setIsAdmin(false);

      if (user) {
        try {
          const token = await getIdTokenResult(user);
          setIsAdmin(token.claims.admin === true);
        } catch (error) {
          console.error(
            "Unable to verify account permissions:",
            error
          );
        }
      }
    });

    return unsubscribe;
  }, []);

  // LOAD ENCOUNTER RECORD
  useEffect(() => {
    async function loadEncounter() {
      setLoading(true);
      setLoadError(false);
      setEncounter(null);

      try {
        // Check local demonstration records first.
        const demoRecord = demoEncounters.find(
          (item) => item.id === id
        );

        if (demoRecord) {
          setEncounter({
            ...demoRecord,
            source: "demo",
          });

          return;
        }

        // Retrieve published Firestore record.
        const encounterRef = doc(db, "publicEncounters", id);
        const snapshot = await getDoc(encounterRef);

        if (snapshot.exists()) {
          const record = {
            id: snapshot.id,
            ...snapshot.data(),
            tags: [],
            source: "firestore",
          };

          if (record.status !== "approved") {
            setEncounter(null);
            return;
          }

          setEncounter(record);
        } else {
          setEncounter(null);
        }
      } catch (error) {
        console.error("Unable to load encounter:", error);
        setLoadError(true);
        setEncounter(null);
      } finally {
        setLoading(false);
      }
    }

    loadEncounter();
  }, [id]);

  // SUBSCRIBE TO ENCOUNTER COMMENTS
  useEffect(() => {
    if (!encounter || encounter.source !== "firestore") {
      setComments([]);
      setCommentsLoading(false);
      setCommentsError("");
      return;
    }

    setCommentsLoading(true);
    setCommentsError("");

    const commentsRef = collection(
      db,
      "publicEncounters",
      encounter.id,
      "comments"
    );

    const commentsQuery = query(
      commentsRef,
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(
      commentsQuery,
      (snapshot) => {
        const records = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setComments(records);
        setCommentsLoading(false);
      },
      (error) => {
        console.error("Unable to load comments:", error);
        setCommentsError("Unable to load the discussion.");
        setCommentsLoading(false);
      }
    );

    return unsubscribe;
  }, [encounter]);

  // SUBMIT COMMENT
  const handleCommentSubmit = async (e) => {
    e.preventDefault();

    const content = newComment.trim();

    if (!content || !currentUser || !encounter) return;

    if (encounter.source !== "firestore") {
      setCommentError(
        "Comments are not available on demonstration records."
      );
      return;
    }

    setPostingComment(true);
    setCommentError("");

    try {
      // Retrieve the member's profile.
      const profileRef = doc(db, "users", currentUser.uid);
      const profileSnapshot = await getDoc(profileRef);

      const profile = profileSnapshot.exists()
        ? profileSnapshot.data()
        : {};

      const username =
        profile.username ||
        currentUser.displayName ||
        currentUser.email?.split("@")[0] ||
        "Archive Member";

      // Save comment to Firestore.
      const commentsRef = collection(
        db,
        "publicEncounters",
        encounter.id,
        "comments"
      );

      await addDoc(commentsRef, {
        authorId: currentUser.uid,
        authorName: username,
        text: content,
        createdAt: serverTimestamp(),
      });

      setNewComment("");
    } catch (error) {
      console.error("Unable to post comment:", error);

      setCommentError(
        "Your comment could not be posted. Please try again."
      );
    } finally {
      setPostingComment(false);
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (commentId) => {
    if (!currentUser || !encounter) return;

    const comment = comments.find(
      (item) => item.id === commentId
    );

    if (!comment) return;

    const canDelete =
      isAdmin || comment.authorId === currentUser.uid;

    if (!canDelete) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    setDeletingComment(commentId);
    setCommentError("");

    try {
      const commentRef = doc(
        db,
        "publicEncounters",
        encounter.id,
        "comments",
        commentId
      );

      await deleteDoc(commentRef);
    } catch (error) {
      console.error("Unable to delete comment:", error);

      setCommentError(
        "Unable to delete this comment. Please try again."
      );
    } finally {
      setDeletingComment("");
    }
  };

  // LOADING SCREEN
  if (loading) {
    return (
      <div className="placeholder-page">
        <h1>Retrieving Archive Record...</h1>
      </div>
    );
  }

  // ERROR SCREEN
  if (loadError) {
    return (
      <div className="placeholder-page">
        <h1>Unable to Retrieve Record</h1>
        <p>Please try again later.</p>
        <Link to="/browse">Return to Archive</Link>
      </div>
    );
  }

  // RECORD NOT FOUND
  if (!encounter) {
    return (
      <div className="placeholder-page">
        <h1>Record Not Found</h1>
        <p>This record may not be publicly available.</p>
        <Link to="/browse">Return to Archive</Link>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-container">

        {/* RETURN TO ARCHIVE */}
        <Link to="/browse" className="back-link">
          <ArrowLeft size={16} />
          Return to Encounter Archive
        </Link>

        {/* ENCOUNTER HEADER */}
        <div className="detail-header">
          <div className="detail-classification">
            <FileText size={15} />
            ENCOUNTER RECORD
          </div>

          <span className="encounter-id">
            {encounter.id}
          </span>

          <h1>{encounter.title}</h1>

          <span className="encounter-category">
            {encounter.category}
          </span>
        </div>

        {/* ENCOUNTER METADATA */}
        <div className="detail-metadata">

          <div>
            <MapPin size={17} />
            <div>
              <span>REPORTED LOCATION</span>
              <strong>
                {encounter.location || "Not provided"}
              </strong>
            </div>
          </div>

          <div>
            <Calendar size={17} />
            <div>
              <span>ENCOUNTER DATE</span>
              <strong>
                {formatEncounterDate(encounter.date)}
              </strong>
            </div>
          </div>

          <div>
            <Calendar size={17} />
            <div>
              <span>DATE SUBMITTED</span>
              <strong>
                {encounter.source === "firestore"
                  ? formatSubmissionDate(encounter.createdAt)
                  : "Demonstration Record"}
              </strong>
            </div>
          </div>

          <div>
            <FileText size={17} />
            <div>
              <span>ARCHIVE STATUS</span>
              <strong>
                {encounter.status || "Demonstration"}
              </strong>
            </div>
          </div>

        </div>

        {/* ENCOUNTER SUMMARY */}
        <section className="detail-section">
          <span className="eyebrow">RECORD CONTENT</span>
          <h2>Encounter Summary</h2>
          <p>{encounter.description}</p>
        </section>

        {/* ADDITIONAL PUBLIC INFORMATION */}
        {encounter.source === "firestore" && (
          <section className="detail-section">
            <span className="eyebrow">
              ADDITIONAL INFORMATION
            </span>

            <h2>Encounter Data</h2>

            <p>
              <strong>Frequency:</strong>{" "}
              {encounter.frequency || "Not specified"}
            </p>
          </section>
        )}

        {/* CLASSIFICATION DATA */}
        <section className="detail-section">
          <span className="eyebrow">CLASSIFICATION DATA</span>
          <h2>Associated Keywords</h2>

          <div className="encounter-tags">
            {(encounter.tags || []).length > 0 ? (
              encounter.tags.map((tag) => (
                <span key={tag}>
                  <Tag size={11} /> {tag}
                </span>
              ))
            ) : (
              <span>No additional keywords assigned.</span>
            )}
          </div>
        </section>

        {/* COMMUNITY DISCUSSION */}
        <section className="discussion-section">

          <div className="discussion-heading">
            <div>
              <span className="eyebrow">
                COMMUNITY DISCUSSION
              </span>

              <h2>
                <MessageCircle size={22} />
                Encounter Discussion
              </h2>
            </div>

            <span className="comment-count">
              {comments.length} Comments
            </span>
          </div>

          {/* COMMENT LIST */}
          <div className="comment-list">

            {commentsLoading ? (
              <p className="discussion-message">
                Loading discussion...
              </p>
            ) : commentsError ? (
              <p className="discussion-message">
                {commentsError}
              </p>
            ) : comments.length === 0 ? (
              <p className="discussion-message">
                No comments yet. Be the first to join the discussion.
              </p>
            ) : (
              comments.map((comment) => (
                <article
                  className="comment-card"
                  key={comment.id}
                >
                  <div className="comment-avatar">
                    {(comment.authorName || "A")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="comment-content">

                    <div className="comment-meta">
                      <strong>
                        {comment.authorName || "Archive Member"}
                      </strong>

                      <span>
                        {formatSubmissionDate(comment.createdAt)}
                      </span>
                    </div>

                    <p>{comment.text}</p>

                    {/* COMMENT MODERATION */}
                    {currentUser &&
                      (isAdmin ||
                        comment.authorId === currentUser.uid) && (
                        <button
                          type="button"
                          className="comment-delete-button"
                          onClick={() =>
                            handleDeleteComment(comment.id)
                          }
                          disabled={
                            deletingComment === comment.id
                          }
                        >
                          <Trash2 size={14} />

                          {deletingComment === comment.id
                            ? "Deleting..."
                            : "Delete"}
                        </button>
                      )}

                  </div>
                </article>
              ))
            )}

          </div>

          {/* COMMENT ERROR */}
          {commentError && (
            <p className="comment-error">
              {commentError}
            </p>
          )}

          {/* COMMENT FORM */}
          {encounter.source === "firestore" ? (
            currentUser ? (
              <form
                className="comment-form"
                onSubmit={handleCommentSubmit}
              >
                <label htmlFor="new-comment">
                  JOIN THE DISCUSSION
                </label>

                <textarea
                  id="new-comment"
                  placeholder="Share your thoughts or ask a question..."
                  value={newComment}
                  onChange={(e) =>
                    setNewComment(e.target.value)
                  }
                  rows={4}
                  maxLength={2000}
                  disabled={postingComment}
                />

                <div className="comment-form-bottom">
                  <span>
                    {newComment.length}/2000 characters
                  </span>

                  <button
                    type="submit"
                    className="primary-button"
                    disabled={
                      !newComment.trim() || postingComment
                    }
                  >
                    <Send size={15} />

                    {postingComment
                      ? "Posting..."
                      : "Post Comment"}
                  </button>
                </div>
              </form>
            ) : (
              <div className="comment-login-prompt">
                <p>
                  Sign in to participate in this discussion.
                </p>

                <Link
                  to="/login"
                  className="primary-button"
                >
                  Sign In
                </Link>
              </div>
            )
          ) : (
            <p className="discussion-message">
              Demonstration records do not support comments.
            </p>
          )}

        </section>

        {/* ARCHIVAL DISCLAIMER */}
        <div className="detail-disclaimer">
          <strong>ARCHIVAL NOTICE</strong>

          <p>
            This record represents an account submitted to the
            Anomaly Archive. Its presence in the archive does not
            constitute independent verification of the reported events.
          </p>
        </div>

      </div>
    </div>
  );
}

export default EncounterDetails;
