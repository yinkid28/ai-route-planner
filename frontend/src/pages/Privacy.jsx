// src/pages/Privacy.jsx
import React from "react";
import LegalPage from "../components/Common/LegalPage";

function Privacy() {
  return (
    <LegalPage title="Privacy Policy" lastUpdated="December 31, 2026">
      <p>
        This Privacy Policy explains what OptiRoute AI collects and how it is used. By using the
        service you consent to the practices described here.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">1. What we collect</h2>
      <p>
        Account details (username, email), authentication data, and the trips and chat messages you
        create while using the service. If you sign in with Google, we receive your verified email
        and basic profile from Google.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">2. How we use it</h2>
      <p>
        To authenticate you, generate route suggestions, maintain your history, and operate and
        improve the service.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">3. Sharing</h2>
      <p>
        We use third-party providers (e.g. Google Maps and AI services) to deliver features. We do
        not sell your personal data.
      </p>
      <h2 className="text-lg font-semibold text-[#17150F] mt-2">4. Your choices</h2>
      <p>
        You can request deletion of your account and associated data at any time by contacting
        support.
      </p>
      <p className="text-[#8A8373]">
        This is placeholder legal text for development. Replace it with your organization's reviewed
        Privacy Policy before launch.
      </p>
    </LegalPage>
  );
}

export default Privacy;
