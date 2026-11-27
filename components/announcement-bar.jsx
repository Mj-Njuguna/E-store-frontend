import Link from "next/link";
import PropTypes from "prop-types";

/**
 * One-line message across the top of every page, switched on in admin settings.
 */
const AnnouncementBar = ({ announcement }) => {
  if (!announcement?.enabled || !announcement.text) return null;

  const isExternal = /^https?:\/\//.test(announcement.link);
  const content = <span className="font-semibold">{announcement.text}</span>;

  return (
    <div className="border-b border-ink bg-box px-4 py-2 text-center text-sm text-ink">
      {announcement.link ? (
        isExternal ? (
          <a href={announcement.link} className="underline-offset-4 hover:underline" rel="noopener noreferrer">
            {content}
          </a>
        ) : (
          <Link href={announcement.link} className="underline-offset-4 hover:underline">
            {content}
          </Link>
        )
      ) : (
        content
      )}
    </div>
  );
};

AnnouncementBar.propTypes = {
  announcement: PropTypes.shape({
    enabled: PropTypes.bool,
    text: PropTypes.string,
    link: PropTypes.string,
  }),
};

export default AnnouncementBar;
