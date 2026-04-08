import { useLayoutEffect } from 'react'
import './Privacy.css'

export default function Privacy() {
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <div className="privacy-page">
      <button className="privacy-page__back" onClick={() => window.history.back()}>← Back</button>
      <div className="privacy-page__container">
        <h1>Full Privacy Policy</h1>
        <p className="privacy-page__meta">Effective Date: March 30, 2026 &nbsp;·&nbsp; Last Updated: March 30, 2026</p>

        <section>
          <h2>1. Introduction</h2>
          <p>Rooteem LLC ("Rooteem," "we," "us," or "our") operates the Rooteem application and website. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our product. Please read this policy carefully. If you do not agree with the terms of this policy, please do not access the site or use the application.</p>
        </section>

        <section>
          <h2>2. Information We Collect</h2>
          <h3>Information You Provide Directly</h3>
          <p>When you create an account, we collect your name and email address. When you use the Sam interface to build routines and choose to save them, we store your routine data (task names, subtask names, scheduling preferences, and configuration settings such as Flying solo / Teem effort tags and reward settings).</p>
          <h3>Information Collected Automatically</h3>
          <p>When you visit our website, we may automatically collect certain information about your device, including your IP address, browser type, operating system, access times, and the pages you have viewed. We may use cookies or similar tracking technologies to collect this information. You can control cookies through your browser settings.</p>
          <h3>Information We Do Not Collect</h3>
          <p>We do not collect financial information, government-issued identification, health or medical records, or biometric data. We do not collect the content of encouragement messages sent between Sam and Stu — these are transmitted but not stored on our servers unless explicitly required for product functionality in a future release, at which point this policy will be updated.</p>
        </section>

        <section>
          <h2>3. How We Use Your Information</h2>
          <p>We use the information we collect to: create and manage your account; save and retrieve your routines when you choose to save them; communicate with you regarding your account, updates, and support requests; improve and optimize our product and user experience; comply with legal obligations.</p>
        </section>

        <section>
          <h2>4. How We Share Your Information</h2>
          <p>We do not sell, rent, or trade your personal information to third parties. We may share information in the following limited circumstances: with service providers who assist us in operating the platform (such as hosting providers), subject to confidentiality obligations; if required by law, regulation, legal process, or governmental request; to protect the rights, property, or safety of Rooteem, our users, or others; in connection with a merger, acquisition, or sale of assets, in which case you will be notified of any change in ownership or use of your personal information.</p>
        </section>

        <section>
          <h2>5. Children's Privacy (COPPA Compliance)</h2>
          <p>Rooteem is designed to be used by people of all ages, including children. However, accounts are created and managed by an adult (Sam). We do not knowingly collect personal information directly from children under the age of 13. The Sam account holder is responsible for any information entered on behalf of a child (Stu). If you are a parent or guardian and believe your child has provided personal information to us without your consent, please contact us at <a href="mailto:privacy@rooteem.com">privacy@rooteem.com</a>. We will take steps to delete such information promptly. If we become aware that we have collected personal information from a child under 13 without verified parental consent, we will delete that information from our servers.</p>
        </section>

        <section>
          <h2>6. Data Retention</h2>
          <p>We retain your personal information for as long as your account is active or as needed to provide you services. If you request account deletion, we will delete your personal data within 30 days, except where we are required to retain it for legal or compliance purposes. Saved routine data is deleted when you delete the routine or when your account is deleted, whichever comes first.</p>
        </section>

        <section>
          <h2>7. Data Security</h2>
          <p>We implement industry-standard security measures including encryption in transit (TLS/SSL) and at rest to protect your personal information. However, no method of transmission over the internet or electronic storage is completely secure, and we cannot guarantee absolute security. If you become aware of any unauthorized access to your account, please notify us immediately.</p>
        </section>

        <section>
          <h2>8. Your Rights and Choices</h2>
          <p>Depending on your location, you may have the following rights regarding your personal data: the right to access and receive a copy of your personal data; the right to correct inaccurate information; the right to request deletion of your personal data; the right to restrict or object to processing of your data; the right to data portability. To exercise any of these rights, contact us at <a href="mailto:privacy@rooteem.com">privacy@rooteem.com</a>. We will respond to your request within 30 days.</p>
        </section>

        <section>
          <h2>9. California Privacy Rights (CCPA/CPRA)</h2>
          <p>If you are a California resident, you have additional rights under the California Consumer Privacy Act and California Privacy Rights Act, including the right to know what personal information we collect and how it is used, the right to request deletion, and the right to opt out of the sale of personal information. We do not sell personal information. To submit a request, contact <a href="mailto:privacy@rooteem.com">privacy@rooteem.com</a>.</p>
        </section>

        <section>
          <h2>10. Cookies and Tracking Technologies</h2>
          <p>Our website may use cookies and similar technologies to enhance your experience. You can control cookies through your browser settings. Disabling cookies may affect certain features of the website but will not affect core product functionality.</p>
        </section>

        <section>
          <h2>11. Third-Party Links</h2>
          <p>Our website or product may contain links to third-party websites or services. We are not responsible for the privacy practices of those third parties. We encourage you to read their privacy policies before providing any personal information.</p>
        </section>

        <section>
          <h2>12. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. When we do, we will revise the "Last Updated" date at the top of this page and, for material changes, notify you via email or a prominent notice on our website. Your continued use of Rooteem after changes are posted constitutes your acceptance of the revised policy.</p>
        </section>

        <section>
          <h2>13. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy or our data practices, please contact us at:</p>
          <p>Rooteem, LLC<br />Email: <a href="mailto:privacy@rooteem.com">privacy@rooteem.com</a></p>
        </section>
      </div>
    </div>
  )
}
