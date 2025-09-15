// src/pages/ForumPostDetail.jsx

import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  doc,
  getDoc,
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import ReactionButtons from "../components/ReactionButtons";
import { v4 as uuidv4 } from "uuid";

export default function ForumPostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [post, setPost] = useState(null);
  const [replies, setReplies] = useState([]);
  const [newReply, setNewReply] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editedReplyContent, setEditedReplyContent] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      const postRef = doc(db, "forumPosts", id);
      const postSnap = await getDoc(postRef);
      if (postSnap.exists()) {
        setPost({ id: postSnap.id, ...postSnap.data() });
      }
      setLoading(false);
    };

    const unsubscribeReplies = onSnapshot(
      collection(db, "forumPosts", id, "replies"),
      (snapshot) => {
        const repliesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setReplies(
          repliesData.sort(
            (a, b) => b.timestamp?.seconds - a.timestamp?.seconds
          )
        );
      }
    );

    fetchPost();
    return () => unsubscribeReplies();
  }, [id]);

  const handleReply = async () => {
    if (!newReply.trim() && !file) return;
    if (!currentUser) return;

    try {
      let fileUrl = null;
      let fileType = null;

      if (file) {
        const fileRef = ref(storage, `forumReplies/${id}/${uuidv4()}_${file.name}`);
        const snapshot = await uploadBytes(fileRef, file);
        fileUrl = await getDownloadURL(snapshot.ref);
        fileType = file.type;
      }

      await addDoc(collection(db, "forumPosts", id, "replies"), {
        content: newReply.trim(),
        fileUrl,
        fileType,
        userId: currentUser.uid,
        username: currentUser.displayName || currentUser.email || "Anonymous",
        timestamp: serverTimestamp(),
        likes: [],
        hates: [],
      });

      setNewReply("");
      setFile(null);
    } catch (err) {
      console.error("Failed to post reply:", err);
    }
  };

  const handleDeletePost = async () => {
    const confirmed = window.confirm("Are you sure you want to delete this post?");
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "forumPosts", id));
      navigate("/forum");
    } catch (error) {
      console.error("Failed to delete post:", error);
    }
  };

  const handleDeleteReply = async (replyId) => {
    const confirmed = window.confirm("Delete this reply?");
    if (!confirmed) return;
    try {
      await deleteDoc(doc(db, "forumPosts", id, "replies", replyId));
    } catch (err) {
      console.error("Failed to delete reply:", err);
    }
  };

  const handleEditReply = async (replyId) => {
    try {
      const replyRef = doc(db, "forumPosts", id, "replies", replyId);
      await updateDoc(replyRef, {
        content: editedReplyContent,
        editedAt: serverTimestamp(),
      });
      setEditingReplyId(null);
      setEditedReplyContent("");
    } catch (error) {
      console.error("Failed to edit reply:", error);
    }
  };

  if (loading) return <p>Loading post...</p>;
  if (!post) return <p>Post not found.</p>;

  return (
    <div className="max-w-3xl mx-auto p-4">
      {/* Main Post */}
      <h2 className="text-2xl font-bold mb-1">{post.title}</h2>
      <p className="text-gray-700 mb-2">{post.content}</p>

      {post.fileUrl && (
        <div className="mt-2">
          {post.fileUrl.match(/\.(jpg|jpeg|png|gif)$/i) ? (
            <img src={post.fileUrl} alt="Uploaded" className="w-full max-w-xs rounded" />
          ) : (
            <a
              href={post.fileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 underline"
            >
              View Attached File
            </a>
          )}
        </div>
      )}

      {/* Post Reactions and Controls */}
      <div className="mt-3 flex justify-between items-center">
        <ReactionButtons docRef={`forumPosts/${post.id}`} />
        {currentUser?.uid === post.userId && (
          <button
            onClick={handleDeletePost}
            className="text-sm text-red-600 hover:underline"
          >
            Delete Post
          </button>
        )}
      </div>

      <hr className="my-5" />

      {/* Replies */}
      <h3 className="text-lg font-semibold mb-2">Replies</h3>

      {replies.map((reply) => (
        <div key={reply.id} className="border-b pb-3 mb-4">
          <div className="flex justify-between items-center text-sm text-gray-600 mb-1">
            <span>By: <strong>{reply.username}</strong></span>
            <span>{reply.timestamp?.toDate().toLocaleString() || "Just now"}</span>
          </div>

          {editingReplyId === reply.id ? (
            <div className="mt-2">
              <textarea
                value={editedReplyContent}
                onChange={(e) => setEditedReplyContent(e.target.value)}
                className="w-full border rounded p-2"
              />
              <button
                onClick={() => handleEditReply(reply.id)}
                className="mt-1 px-3 py-1 bg-green-500 text-white rounded"
              >
                Save
              </button>
            </div>
          ) : (
            <p className="text-sm">{reply.content}</p>
          )}

          {reply.fileUrl && (
            <div className="mt-2">
              {reply.fileType?.startsWith("image/") ? (
                <img
                  src={reply.fileUrl}
                  alt="Reply Attachment"
                  className="w-48 rounded shadow"
                />
              ) : (
                <a
                  href={reply.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 underline"
                >
                  View Attachment
                </a>
              )}
            </div>
          )}

          <div className="mt-2 flex justify-between items-center">
            <ReactionButtons docRef={`forumPosts/${post.id}/replies/${reply.id}`} />
            {currentUser?.uid === reply.userId && (
              <div className="space-x-3 text-sm">
                <button
                  onClick={() => {
                    setEditingReplyId(reply.id);
                    setEditedReplyContent(reply.content);
                  }}
                  className="text-blue-600 hover:underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDeleteReply(reply.id)}
                  className="text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      ))}

      {/* Reply Form */}
      <div className="mt-6">
        <textarea
          value={newReply}
          onChange={(e) => setNewReply(e.target.value)}
          className="w-full border rounded p-2"
          placeholder="Write your reply..."
          rows={3}
        ></textarea>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="mt-2"
        />

        <button
          onClick={handleReply}
          className="mt-3 bg-blue-600 text-white px-4 py-1 rounded"
        >
          Reply
        </button>
      </div>
    </div>
  );
}
