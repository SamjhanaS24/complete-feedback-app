import { useState, useEffect } from "react";
import "./App.css";

function saveFeedback(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ...data, id: Date.now() }), 1500);
  });
}

function loadFeedback() {
  return new Promise((resolve) => {
    setTimeout(() => {
      const saved = localStorage.getItem("feedbacks");
      resolve(saved ? JSON.parse(saved) : []);
    }, 800);
  });
}

function App() {
  const [name, setName] = useState("");
  const [rating, setRating] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState({});
  const [feedbacks, setFeedbacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadFeedback()
      .then((data) => setFeedbacks(data))
      .catch(() => setMessage("Could not load feedback."))
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("feedbacks", JSON.stringify(feedbacks));
    }
  }, [feedbacks, isLoading]);

  function validate() {
    const newErrors = {};
    if (name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 letters.";
    } else if (name.trim().length > 30) {
      newErrors.name = "Name is too long (max 30).";
    }
    if (!rating) {
      newErrors.rating = "Please choose a rating.";
    }
    if (comment.trim().length < 10) {
      newErrors.comment = "Comment must be at least 10 characters.";
    } else if (comment.trim().length > 300) {
      newErrors.comment = "Comment is too long (max 300).";
    }
    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");

    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const saved = await saveFeedback({
        name: name.trim(),
        rating: Number(rating),
        comment: comment.trim(),
      });
      setFeedbacks([saved, ...feedbacks]);
      setName("");
      setRating("");
      setComment("");
      setMessage("Thank you! Your feedback was submitted.");
    } catch (error) {
      console.error(error);
      setMessage("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDelete(id) {
    setFeedbacks(feedbacks.filter((f) => f.id !== id));
  }

  const average =
    feedbacks.length > 0
      ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
      : 0;

  return (
    <div className="container">
      <h1>Feedback App</h1>

      <form onSubmit={handleSubmit} className="card" noValidate>
        <label>Name</label>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          disabled={isSubmitting}
          onChange={(e) => {
            setName(e.target.value);
            setErrors({ ...errors, name: "" });
          }}
        />
        {errors.name && <p className="error">{errors.name}</p>}

        <label>Rating</label>
        <select
          value={rating}
          disabled={isSubmitting}
          onChange={(e) => {
            setRating(e.target.value);
            setErrors({ ...errors, rating: "" });
          }}
        >
          <option value="">Choose rating</option>
          <option value="5">⭐⭐⭐⭐⭐ Excellent</option>
          <option value="4">⭐⭐⭐⭐ Good</option>
          <option value="3">⭐⭐⭐ Okay</option>
          <option value="2">⭐⭐ Bad</option>
          <option value="1">⭐ Very bad</option>
        </select>
        {errors.rating && <p className="error">{errors.rating}</p>}

        <label>Comment</label>
        <textarea
          rows={4}
          placeholder="Write your feedback..."
          value={comment}
          disabled={isSubmitting}
          onChange={(e) => {
            setComment(e.target.value);
            setErrors({ ...errors, comment: "" });
          }}
        />
        <p className="counter">{comment.length}/300</p>
        {errors.comment && <p className="error">{errors.comment}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Submit"}
        </button>

        {message && <p className="message">{message}</p>}
      </form>

      <h2>All Feedback ({feedbacks.length})</h2>
      {feedbacks.length > 0 && <p>Average rating: ⭐ {average} / 5</p>}

      {isLoading && <p>Loading feedback...</p>}
      {!isLoading && feedbacks.length === 0 && <p>No feedback yet. Be the first!</p>}

      {feedbacks.map((f) => (
        <div key={f.id} className="card feedback">
          <div className="top">
            <b>{f.name}</b>
            <span>{"⭐".repeat(f.rating)}</span>
          </div>
          <p>{f.comment}</p>
          <button className="delete" onClick={() => handleDelete(f.id)}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

export default App;