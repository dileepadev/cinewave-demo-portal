import { Article } from "@/components/Article";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Article title="Terms">
      <p>CineWave is a demo project, not a cinema. By using it, you agree to this:</p>
      <ul>
        <li>The movies, halls and tickets are made up. A ticket lets you in nowhere.</li>
        <li>Payments are tests. Never enter a real card.</li>
        <li>
          The demo accounts are shared. Other people see what you book there, so keep private things
          out of them.
        </li>
        <li>Everything may be reset or switched off at any time, without notice.</li>
        <li>CineAgent can be wrong. What counts is what stands under My tickets.</li>
        <li>
          Please don’t try to break it for others. Report security problems to its maintainer.
        </li>
      </ul>
      <p>The software comes under the MIT license, without any warranty.</p>
    </Article>
  );
}
