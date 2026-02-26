function fetchUserProfile(userId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const user = {
            id: userId,
            name: "Lebron James",
            email: "LebronJames@email.com",
            username: "Lebron23"
      };
      resolve(user);
    }, 1000);
  });
}

function fetchUserPosts(userId) {
    return new Promise((resolve, reject) => {

        setTimeout(() => {

            const posts = [
                {
                    postId: 1,
                    userId: userId,
                    title: "Cleveland Cavaliers",
                    content: "LeBron started his career in Cleveland."
                },
                {
                    postId: 2,
                    userId: userId,
                    title: "Miami Heat",
                    content: "He won championships in Miami."
                },
                {
                    postId: 3,
                    userId: userId,
                    title: "Los Angeles Lakers",
                    content: "He continued his success in Los Angeles."
                }
            ];

            resolve(posts);

        }, 1500);

    });
}

function fetchPostComments(postId) {
    return new Promise((resolve, reject) => {

        setTimeout(() => {

            if (Math.random() < 0.3) {
                reject(new Error("Failed to fetch comments"));
                return;

            }

            const comments = [
                {
                    commentId: 1,
                    postId: postId,
                    username: "nbafan1",
                    comment: "Great player."
                },
                {
                    commentId: 2,
                    postId: postId,
                    username: "nbafan2",
                    comment: "Amazing career."
                },
                {
                    commentId: 3,
                    postId: postId,
                    username: "nbafan3",
                    comment: "Legend."
                }
            ];

            resolve(comments);

        }, 2000);

    });
}

async function fetchDataSequentially(userId) {
    console.log("Starting sequential fetch...");
    const startTime = Date.now();

    try {

        const user = await fetchUserProfile(userId);
        console.log("User profile retrieved");

        const posts = await fetchUserPosts(userId);
        console.log("Posts retrieved");

        for (let post of posts) {
            const comments = await fetchPostComments(post.postId);
            post.comments = comments;
            console.log(`Comments retrieved for post ${post.postId}`);
        }

        const endTime = Date.now();
        console.log(`Sequential fetch took ${endTime - startTime} ms`);

        return {
            user: user,
            posts: posts
        };

    } catch (error) {
        console.error("Error in sequential fetch:", error.message);
    }
}

async function fetchDataInParallel(userId) {
    console.log("Starting parallel fetch...");
    const startTime = Date.now();

    try {

        const [user, posts] = await Promise.all([
            fetchUserProfile(userId),
            fetchUserPosts(userId)
        ]);

        console.log("User and posts retrieved simultaneously");

        const commentPromises = posts.map(post =>
            fetchPostComments(post.postId)
        );

        const allComments = await Promise.all(commentPromises);

        posts.forEach((post, index) => {
            post.comments = allComments[index];
        });

        const endTime = Date.now();
        console.log(`Parallel fetch took ${endTime - startTime} ms`);

        return {
            user: user,
            posts: posts
        };

    } catch (error) {
        console.error("Error in parallel fetch:", error.message);
    }
}

async function fetchDataWithErrorHandling(userId) {
    console.log("Starting fetch with error handling...");
    const startTime = Date.now();

    try {

        const [user, posts] = await Promise.all([
            fetchUserProfile(userId),
            fetchUserPosts(userId)
        ]);

        const commentPromises = posts.map(post =>
            fetchPostComments(post.postId)
                .catch(error => {
                    console.error(`Error fetching comments for post ${post.postId}:`, error.message);
                    return [];
                })
        );

        const allComments = await Promise.all(commentPromises);

        posts.forEach((post, index) => {
            post.comments = allComments[index];
        });

        const endTime = Date.now();
        console.log(`Fetch completed in ${endTime - startTime} ms`);

        return {
            user: user,
            posts: posts
        };

    } catch (error) {

        console.error("Critical error occurred:", error.message);

        return {
            error: "Something went wrong. Please try again."
        };
    }
}

async function getUserContent(userId) {
    console.log("=== Fetching all user content ===");

    try {

        const user = await fetchUserProfile(userId);
        console.log("Step 1: User profile retrieved -", user.name);

        const posts = await fetchUserPosts(userId);
        console.log("Step 2: Posts retrieved -", posts.length);

        for (let post of posts) {
            const comments = await fetchPostComments(post.postId);
            post.comments = comments;
        }
        console.log("Step 3: Comments retrieved");

        const allContent = {
            user: user,
            posts: posts
        };

        return allContent;

    } catch (error) {
        console.error("Failed to fetch user content:", error.message);
        throw error;
    }
}

function displayResults(data, container) {

    container.innerHTML = "";

    const userSection = document.createElement("div");

    const userTitle = document.createElement("h2");
    userTitle.textContent = "User Information";
    userSection.appendChild(userTitle);

    const userInfo = document.createElement("p");
    userInfo.textContent = `${data.user.name} (${data.user.email})`;
    userSection.appendChild(userInfo);

    container.appendChild(userSection);

    const postsSection = document.createElement("div");

    const postsTitle = document.createElement("h2");
    postsTitle.textContent = "Posts";
    postsSection.appendChild(postsTitle);

    data.posts.forEach(post => {

        const postDiv = document.createElement("div");

        const postTitle = document.createElement("h3");
        postTitle.textContent = post.title;
        postDiv.appendChild(postTitle);

        const commentsList = document.createElement("ul");

        post.comments.forEach(comment => {
            const commentItem = document.createElement("li");
            commentItem.textContent = `${comment.username}: ${comment.comment}`;
            commentsList.appendChild(commentItem);
        });

        postDiv.appendChild(commentsList);
        postsSection.appendChild(postDiv);
    });

    container.appendChild(postsSection);
}

document.getElementById("sequentialButton").addEventListener("click", async () => {
    const outputDiv = document.getElementById("output");
    outputDiv.textContent = "Loading...";

    try {
        const data = await fetchDataSequentially(1);
        displayResults(data, outputDiv);
    } catch (error) {
        outputDiv.textContent = "Error: " + error.message;
    }
});

document.getElementById("parallelButton").addEventListener("click", async () => {
    const outputDiv = document.getElementById("output");
    outputDiv.textContent = "Loading...";

    try {
        const data = await fetchDataInParallel(1);
        displayResults(data, outputDiv);
    } catch (error) {
        outputDiv.textContent = "Error: " + error.message;
    }
});