import { ArrowUpRightIcon } from "@heroicons/react/24/outline";
import { GithubIcon } from "@/components/github-icon";
import { site } from "@/lib/site";

function SocialIcon({ id }: { id: (typeof site.socials)[number]["id"] }) {
  if (id === "github") return <GithubIcon className="social-icon" />;
  if (id === "x") return (
    <svg className="social-icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3L12 14.3 5.3 22H2.1l7.3-8.4L1.6 2h6.5l4.5 7.1L18.9 2Zm-1.1 18h1.7L7.2 4H5.4L17.8 20Z" />
    </svg>
  );
  return <span className="social-icon zhihu-icon" aria-hidden="true">知</span>;
}

export function SocialLinks({ layout = "inline" }: { layout?: "inline" | "vertical" }) {
  return (
    <ul className={`social-links social-links--${layout}`} role="list" aria-label="社交媒体">
      {site.socials.map(social => (
        <li key={social.id}>
          <a href={social.url} target="_blank" rel="noopener noreferrer" aria-label={`${social.label} · ${social.handle}（新窗口）`}>
            <SocialIcon id={social.id} />
            <span>{social.label}</span>
            {layout === "inline" && <ArrowUpRightIcon className="social-arrow" aria-hidden="true" />}
          </a>
        </li>
      ))}
    </ul>
  );
}
