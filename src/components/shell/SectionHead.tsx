import styles from './SectionHead.module.css';

/** The head of a page section: an optional sheet number, the heading `id` names, and its description. */
export function SectionHead({
  id,
  no,
  title,
  description,
}: {
  id: string;
  no?: string;
  title: string;
  description: string;
}) {
  return (
    <div className={styles.head}>
      {no ? <span className={styles.no}>{no}</span> : null}
      <h2 id={id} className="disp">
        {title}
      </h2>
      <p>{description}</p>
    </div>
  );
}
