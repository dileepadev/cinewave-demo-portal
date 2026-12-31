import { Article } from "@/components/Article";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Article title="Privacy">
      <p>
        CineWave is a demo. It keeps as little as it can, for a short time, and shows no ads and no
        trackers.
      </p>
      <h2>What is stored</h2>
      <ul>
        <li>
          <strong>Your account:</strong> your name, your email address, and your password as a hash
          that can’t be turned back.
        </li>
        <li>
          <strong>Your bookings:</strong> movie, time, seats and amount. CineWave never sees card
          details.
        </li>
        <li>
          <strong>Your chats with CineAgent:</strong> for 7 days after the last message, or until
          you delete them.
        </li>
        <li>
          <strong>A fingerprint of your internet address:</strong> for up to a day, to limit how
          often someone can try passwords. The address itself isn’t kept.
        </li>
      </ul>
      <h2>How long</h2>
      <p>
        An account that you create is deleted after 7 days. You can delete it earlier on the account
        page. The booking stays in the sales figures, without your name.
      </p>
      <h2>Who else sees it</h2>
      <ul>
        <li>
          <strong>The language model behind CineAgent</strong> gets what you write to it and what it
          looks up for you, such as your bookings. It never gets your name, email address or
          password unless you type them. On a free plan, its provider may use the text to improve
          its products.
        </li>
        <li>
          <strong>Have I Been Pwned</strong> gets the first 5 characters of your new password’s
          hash, to tell whether the password is known from a leak. It can’t tell which one it is.
        </li>
        <li>
          <strong>PayHere</strong>, when it is turned on, gets your name, your email address and the
          amount for the test payment.
        </li>
      </ul>
      <h2>Cookies</h2>
      <p>Two cookies keep you signed in, and one remembers a light or dark choice. That is all.</p>
    </Article>
  );
}
