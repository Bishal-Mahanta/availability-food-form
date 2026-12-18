# A Little Planning — React + Google Sheets

A responsive, single-person availability and food-preference form. The public website is hosted on GitHub Pages; submissions are sent to a Google Apps Script web app, saved in your Google Sheet, and emailed to you.

## 1. Connect the response system (one-time setup)

1. Sign in to the Google account where you want to receive responses.
2. Create a new Google Sheet (any name is fine).
3. In that Sheet, open **Extensions → Apps Script**.
4. Open `google-apps-script/Code.gs` from this project and copy all its contents into the Apps Script editor, replacing the starter code.
5. At the top of `Code.gs`, change `YOUR_EMAIL@example.com` to the email address where you want notifications.
6. Click **Save**. In the function dropdown, select `setup` and click **Run**. Approve the Google permissions. This creates the response tab and prepares email notifications. The execution log contains the Sheet URL.
7. Click **Deploy → New deployment**. Select the gear icon and choose **Web app**.
8. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy. Authorize if prompted.
9. Copy the Web app URL. It should end in `/exec`.
10. Open `src/config.js` and paste the URL between the quotes:

   ```js
   export const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/your-deployment-id/exec'
   ```

11. Save the file. The form is now connected to your Sheet and email.

**Important:** Anyone who has the public form link can submit a response. The Google Sheet itself remains private in your Google account. Do not share the Sheet with the respondent unless you want them to see the stored entries.

## 2. Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173/`.

## 3. Publish on GitHub Pages

1. Create a GitHub repository named `availability-food-form` (or change the `base` value in `vite.config.js` to match your repository name).
2. Push the project files to the `main` branch.
3. In GitHub, open **Settings → Pages** and set the source to **GitHub Actions**.
4. The included workflow at `.github/workflows/deploy.yml` builds and deploys the site automatically on every push to `main`.
5. After the workflow succeeds, GitHub will show your website URL under **Settings → Pages**.

## Notes

- Google Apps Script creates the response spreadsheet on the first `setup()` run and stores its ID in Script Properties.
- Each submission is appended as a new row and triggers an email notification with a link to the Sheet.
- If you edit the Apps Script after deployment, use **Deploy → Manage deployments → Edit → New version → Deploy** so the live web app uses the updated code.
- The Apps Script web app URL is an endpoint, not a private API key. Do not put service-account credentials or other secrets in the React app.
