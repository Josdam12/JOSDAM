// src/pages/ForumPage.jsx

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db, storage } from "../firebase";
import {
  collection,
  query,
  orderBy,
  addDoc,
  serverTimestamp,
  startAfter,
  getDocs,
  doc,
  getDoc,
  limit,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import ReactionButtons from "../components/ReactionButtons";
import { useNavigate } from "react-router-dom";

export default function ForumPage() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [newPost, setNewPost] = useState({ title: "", content: "" });
  const [file, setFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("newest");
  const [lastVisible, setLastVisible] = useState(null);
  const [pageStack, setPageStack] = useState([]);
  const [disableNext, setDisableNext] = useState(false);
  const [disablePrev, setDisablePrev] = useState(true);
  const navigate = useNavigate();
  const pageSize = 10;

  useEffect(() => {
    loadInitialPosts();
  }, []);

  const loadInitialPosts = async () => {
    const q = query(collection(db, "forumPosts"), orderBy("createdAt", "desc"), limit(pageSize));
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    setPosts(docs);
    setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
    setPageStack([snapshot.docs[0]]);
    setDisablePrev(true);
    setDisableNext(snapshot.docs.length < pageSize);
  };

  const loadNextPage = async () => {
    if (!lastVisible) return;
    const q = query(
      collection(db, "forumPosts"),
      orderBy("createdAt", "desc"),
      startAfter(lastVisible),
      limit(pageSize)
    );
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (docs.length > 0) {
      setPosts(docs);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setPageStack(prev => [...prev, snapshot.docs[0]]);
      setDisablePrev(false);
      setDisableNext(docs.length < pageSize);
    } else {
      setDisableNext(true);
    }
  };

  const loadPrevPage = async () => {
    if (pageStack.length < 2) return;

    const prevStart = pageStack[pageStack.length - 2];
    const q = query(
      collection(db, "forumPosts"),
      orderBy("createdAt", "desc"),
      startAfter(prevStart),
      limit(pageSize)
    );
    const snapshot = await getDocs(q);
    const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

    if (docs.length > 0) {
      setPosts(docs);
      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
      setPageStack(prev => prev.slice(0, -1));
      setDisablePrev(pageStack.length <= 2);
      setDisableNext(false);
    }
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    if (!newPost.title || !newPost.content) return;

    try {
      let fileUrl = null;

      if (file) {
        const storageRef = ref(storage, `forumUploads/${Date.now()}_${file.name}`);
        const snapshot = await uploadBytes(storageRef, file);
        fileUrl = await getDownloadURL(snapshot.ref);
      }

      let username = "Anonymous";
      if (currentUser) {
        const userDoc = await getDoc(doc(db, "users", currentUser.uid));
        username = userDoc.exists() ? userDoc.data().username || "Anonymous" : "Anonymous";
      }

      await addDoc(collection(db, "forumPosts"), {
        title: newPost.title,
        content: newPost.content,
        fileUrl,
        createdAt: serverTimestamp(),
        likes: [],
        hates: [],
        userId: currentUser?.uid || "guest",
        author: username,
      });

      setNewPost({ title: "", content: "" });
      setFile(null);
      setShowForm(false);
      loadInitialPosts();
    } catch (error) {
      console.error("Error submitting post:", error);
    }
  };

  const filteredPosts = posts
    .filter((post) => {
      const search = searchTerm.toLowerCase();
      return (
        post.title?.toLowerCase().includes(search) ||
        post.content?.toLowerCase().includes(search)
      );
    })
    .sort((a, b) => {
      if (sortOption === "mostLiked") {
        return (b.likes?.length || 0) - (a.likes?.length || 0);
      } else if (sortOption === "oldest") {
        return (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0);
      } else {
        return (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0);
      }
    });

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Forum</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-3 py-1 rounded"
        >
          {showForm ? "Cancel" : "Create Post"}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="Search posts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border p-2 rounded w-full sm:w-2/3"
        />
        <select
          value={sortOption}
          onChange={(e) => setSortOption(e.target.value)}
          className="border p-2 rounded w-full sm:w-1/3"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="mostLiked">Sort: Most Liked</option>
        </select>
      </div>

      {showForm && (
        <form onSubmit={handlePostSubmit} className="mb-6">
          <input
            type="text"
            placeholder="Title"
            value={newPost.title}
            onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
            className="w-full mb-2 border p-2 rounded"
            required
          />
          <textarea
            placeholder="Content"
            value={newPost.content}
            onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
            className="w-full mb-2 border p-2 rounded"
            required
          />
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            className="mb-2"
          />
          <button type="submit" className="bg-green-600 text-white px-3 py-1 rounded">
            Post
          </button>
        </form>
      )}

      {filteredPosts.map((post) => (
        <div
          key={post.id}
          className="border rounded p-3 mb-4 hover:bg-gray-50 cursor-pointer"
          onClick={() => navigate(`/forum/${post.id}`)}
        >
          <h2 className="font-bold text-lg">{post.title}</h2>
          <p className="text-sm text-gray-600">By {post.author || "Anonymous"}</p>
          <p className="text-gray-700 truncate">{post.content}</p>

          {post.fileUrl && (
            <div className="mt-2">
              {post.fileUrl.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                <img src={post.fileUrl} alt="Uploaded" className="w-full max-w-xs rounded" />
              ) : (
                <a
                  href={post.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-blue-600 underline"
                >
                  View Attached File
                </a>
              )}
            </div>
          )}

          <div className="mt-3" onClick={(e) => e.stopPropagation()}>
            <ReactionButtons docRef={`forumPosts/${post.id}`} />
          </div>
        </div>
      ))}

      <div className="flex justify-between mt-6">
        <button
          onClick={loadPrevPage}
          disabled={disablePrev}
          className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <button
          onClick={loadNextPage}
          disabled={disableNext}
          className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
}
