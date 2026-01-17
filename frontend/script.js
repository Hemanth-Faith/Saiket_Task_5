const API_URL = "http://localhost:3000/api";

// DOM elements
const postForm = document.getElementById("postForm");
const titleInput = document.getElementById("postTitle");
const authorInput = document.getElementById("postAuthor");
const contentInput = document.getElementById("postContent");
const editIdInput = document.getElementById("editId");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const postsContainer = document.getElementById("postsContainer");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");

/* -------- Rendering -------- */

async function renderPosts(filterText = "") {
    const searchParams = filterText ? `?search=${encodeURIComponent(filterText)}` : "";
    try {
        const response = await fetch(`${API_URL}/posts${searchParams}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const { data: posts } = await response.json();

        postsContainer.innerHTML = "";

        if (posts.length === 0) {
            emptyState.style.display = "block";
            return;
        }

        emptyState.style.display = "none";

        posts
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .forEach((post) => {
                const card = document.createElement("article");
                card.className = "post-card";

                const header = document.createElement("div");
                header.className = "post-header";

                const title = document.createElement("h3");
                title.className = "post-title";
                title.textContent = post.title;

                const meta = document.createElement("div");
                meta.className = "post-meta";

                const date = new Date(post.createdAt);
                const dateStr = date.toLocaleString();

                meta.textContent = `${post.author || "Anonymous"} • ${dateStr}`;

                header.appendChild(title);
                header.appendChild(meta);

                const content = document.createElement("p");
                content.className = "post-content";
                content.textContent = post.content;

                const actions = document.createElement("div");
                actions.className = "post-actions";

                const editBtn = document.createElement("button");
                editBtn.className = "edit-btn";
                editBtn.textContent = "Edit";
                editBtn.addEventListener("click", () => startEdit(post.id));

                const deleteBtn = document.createElement("button");
                deleteBtn.className = "delete-btn";
                deleteBtn.textContent = "Delete";
                deleteBtn.addEventListener("click", () => deletePost(post.id));

                actions.appendChild(editBtn);
                actions.appendChild(deleteBtn);
                card.appendChild(header);
                card.appendChild(content);
                card.appendChild(actions);

                postsContainer.appendChild(card);
            });
    } catch (error) {
        console.error("Failed to fetch posts:", error);
        postsContainer.innerHTML = `<p class="error-message">Failed to load posts. Make sure the backend server is running.</p>`;
        emptyState.style.display = "none";
    }
}

/* -------- CRUD actions -------- */

async function createPost({ title, author, content }) {
    try {
        const response = await fetch(`${API_URL}/posts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, author: author || "Anonymous", content }),
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        await response.json();
        renderPosts(searchInput.value);
    } catch (error) {
        console.error("Failed to create post:", error);
        alert("Failed to create post. See console for details.");
    }
}

async function updatePost(id, { title, author, content }) {
    try {
        const response = await fetch(`${API_URL}/posts/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, author: author || "Anonymous", content }),
        });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        await response.json();
        renderPosts(searchInput.value);
    } catch (error) {
        console.error(`Failed to update post ${id}:`, error);
        alert("Failed to update post. See console for details.");
    }
}

async function deletePost(id) {
    const ok = confirm("Delete this post permanently?");
    if (!ok) return;

    try {
        const response = await fetch(`${API_URL}/posts/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        await response.json();
        renderPosts(searchInput.value);
    } catch (error) {
        console.error(`Failed to delete post ${id}:`, error);
        alert("Failed to delete post. See console for details.");
    }
}

/* -------- Form handlers -------- */

function resetForm() {
    postForm.reset();
    editIdInput.value = "";
    saveBtn.textContent = "Publish Post";
}

async function startEdit(id) {
    try {
        const response = await fetch(`${API_URL}/posts`);
        const { data: posts } = await response.json();
        const post = posts.find((p) => p.id === id);

        if (!post) {
            alert("Post not found. It might have been deleted.");
            return;
        }

        titleInput.value = post.title;
        authorInput.value = post.author === "Anonymous" ? "" : post.author;
        contentInput.value = post.content;
        editIdInput.value = post.id;
        saveBtn.textContent = "Update Post";

        document.getElementById("editor").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        console.error(`Failed to start edit for post ${id}:`, error);
        alert("Failed to load post for editing. See console for details.");
    }
}


postForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const title = titleInput.value.trim();
    const author = authorInput.value.trim();
    const content = contentInput.value.trim();

    if (!title || !content) {
        alert("Please provide at least a title and some content.");
        return;
    }

    const editId = editIdInput.value;

    if (editId) {
        updatePost(parseInt(editId, 10), { title, author, content });
    } else {
        createPost({ title, author, content });
    }

    resetForm();
});

clearBtn.addEventListener("click", () => {
    resetForm();
});

/* -------- Search -------- */

searchInput.addEventListener("input", (e) => {
    renderPosts(e.target.value);
});

/* -------- Initial load -------- */

document.addEventListener("DOMContentLoaded", () => {
    renderPosts();
});