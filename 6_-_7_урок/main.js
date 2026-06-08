const BASE_URL = "http://localhost:8000/posts";

const api = {
    async getPosts() {
        const res = await fetch(BASE_URL);
        return res.json();
    },
    async addPost(post) {
        const res = await fetch(BASE_URL, {
            method: "POST",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(post)
        });
        return res.json();
    },
    async deletePost(id) {
        const res = await fetch(`${BASE_URL}/${id}`, { method: "DELETE" });
        return res.ok;
    },
    async updatePost(id, data) {
        const res = await fetch(`${BASE_URL}/${id}`, {
            method: "PATCH",
            headers: { "Content-type": "application/json" },
            body: JSON.stringify(data)
        });
        return res.json();
    }
};

const isValid = (text) => text.trim().length > 0;

const createPostElement = (post) => {
    const li = document.createElement("li");
    li.dataset.id = post.id;
    li.innerHTML = `
        <div class="view-container">
            <b class="post-title">${post.title}</b>
            <p class="post-text" style="font-size: 0.9em; opacity: 0.7; margin-top: 5px;">${post.body}</p>
            <div class="btn-group">
                <button class="action-btn edit-btn">изменить</button>
                <button class="action-btn delete-btn">удалить</button>
            </div>
        </div>
        <div class="edit-container" style="display: none; flex-direction: column; gap: 10px;">
            <input type="text" class="edit-input" value="${post.title}">
            <textarea class="edit-body">${post.body}</textarea>
            <div class="btn-group">
                <button class="action-btn save-btn">сохранить</button>
                <button class="action-btn cancel-btn">отмена</button>
            </div>
        </div>
    `;
    return li;
};

const list = document.getElementById("posts-list");
const form = document.getElementById("post-form");

(async () => {
    const posts = await api.getPosts();
    if (Array.isArray(posts)) posts.forEach(p => list.appendChild(createPostElement(p)));
})();

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = document.getElementById("title-input").value;
    const body = document.getElementById("body-input").value;

    if (!isValid(title) || !isValid(body)) return alert("Поля не могут быть пустыми!");

    const newPost = await api.addPost({ title, body });
    list.appendChild(createPostElement(newPost));
    form.reset();
});

list.addEventListener("click", async (e) => {
    const li = e.target.closest("li");
    if (!li) return;

    const id = li.dataset.id;
    const view = li.querySelector(".view-container");
    const edit = li.querySelector(".edit-container");

    if (e.target.classList.contains("delete-btn")) {
        if (await api.deletePost(id)) li.remove();
    }

    if (e.target.classList.contains("edit-btn")) {
        view.style.display = "none";
        edit.style.display = "flex";
    }

    if (e.target.classList.contains("cancel-btn")) {
        view.style.display = "block";
        edit.style.display = "none";
    }

    if (e.target.classList.contains("save-btn")) {
        const title = li.querySelector(".edit-input").value;
        const body = li.querySelector(".edit-body").value;

        if (!isValid(title) || !isValid(body)) return alert("Заполни поля!");

        const updated = await api.updatePost(id, { title, body });
        if (updated) {
            li.querySelector(".post-title").textContent = updated.title;
            li.querySelector(".post-text").textContent = updated.body;
            view.style.display = "block";
            edit.style.display = "none";
        }
    }
});
