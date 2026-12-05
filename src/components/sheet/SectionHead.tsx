import styles from './SectionHead.module.css';

/** The head of a layout section: the heading `aria-labelledby="layout"` points at, and its description. */
export function SectionHead({ title, description }: { title: string; description: string }) {
  return (
    <div className={styles.head}>
      <h2 id="layout" className="disp">
        {title}
      </h2>
      <p>{description}</p>
    </div>
  );
}
