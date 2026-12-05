import styles from './SectionHead.module.css';

/** The head of a page section: an optional sheet number, the heading `id` names, and its description. */
export function SectionHead({
  id,
  no,
  title,
  description,
  level = 2,
  className,
}: {
  id: string;
  no?: string;
  title: string;
  description: string;
  /** The heading rank; the page's one H1 is a section head too. */
  level?: 1 | 2;
  className?: string;
}) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div className={className ? `${styles.head} ${className}` : styles.head}>
      {no ? <span className={styles.no}>{no}</span> : null}
      <Heading id={id} className="disp">
        {title}
      </Heading>
      <p>{description}</p>
    </div>
  );
}
