# LankaBay Free Deployment Guide / නොමිලේ වෙබ් අඩවිය පළ කිරීමේ උපදෙස්

Since this is a full-stack application (Express Backend + React Frontend), you cannot host it on static-only hosts like GitHub Pages. You need a platform that supports running Node.js. 

We recommend **Render.com** because it has a completely free tier for Node.js Web Services and is very easy to set up.

---

## 1. Prepare and Push your Code to GitHub / කේතය GitHub වෙත එක් කිරීම

First, make sure your project is pushed to a private or public GitHub repository.

1. Open your terminal in the project directory.
2. Run the following commands:
   ```bash
   git init
   git add .
   git commit -m "Initial commit for LankaBay"
   ```
3. Create a new repository on [GitHub](https://github.com).
4. Link it and push your code:
   ```bash
   git remote add origin <your-github-repo-url>
   git branch -M main
   git push -u origin main
   ```

---

## 2. Deploy on Render.com / Render.com හරහා සජීවී කිරීම

1. Create a free account on [Render.com](https://render.com).
2. Once logged in, click the **"New +"** button and select **"Web Service"**.
3. Choose **"Build and deploy from a Git repository"** and click **Next**.
4. Connect your GitHub account and select your **LankaBay** repository.
5. In the configuration page, set the following:
   * **Name:** `lankabay` (or any preferred name / කැමති නමක්)
   * **Region:** Select **Singapore** (closest to Sri Lanka for faster speed / ආසන්නතම කලාපය)
   * **Branch:** `main`
   * **Runtime:** `Node`
   * **Build Command:** `npm install && npm run build`
   * **Start Command:** `npm start`
   * **Instance Type:** Select **Free** (නොමිලේ ලබාදෙන පැකේජය)

6. **Add Environment Variables (පරිසර විචල්‍යයන් එක් කිරීම):**
   Scroll down and click **"Advanced"**. Add the following variables under the **"Environment Variables"** section:
   * **Key:** `GEMINI_API_KEY` | **Value:** *(Your Gemini API key from Google AI Studio)*
   * **Key:** `NODE_ENV` | **Value:** `production`

7. Click **"Deploy Web Service"**.

Render will now pull your code, install dependencies, compile the Vite React frontend, bundle the Express server, and start the app. Once completed, Render will provide you with a live URL (e.g., `https://lankabay.onrender.com`).

---

## 3. Important Production Notes / වැදගත් සටහන්

* **Cold Starts (පළමු පිවිසුම ප්‍රමාද වීම):** 
  Because of the free tier limitation, if the website does not receive traffic for 15 minutes, the server will go to sleep (spin down). When someone visits it after a sleep period, it may take 40-50 seconds to wake up (spin up) and load.
* **Database Reset (දත්ත මැකී යාම):**
  Render's free tier container is ephemeral. This means if the server restarts or redeploys, any newly added items or orders saved in `db_store.json` will reset back to the default seeded values. (For a permanent database, you can connect a free MongoDB Atlas or Supabase PostgreSQL instance in the future).
