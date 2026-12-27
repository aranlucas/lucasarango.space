type SectionHeadingOptions = { aside?: React.ReactNode };

/** A receipt section: a bitmap heading, with an optional tally or link printed flush right. */
export function SectionHeading({
  aside,
  children,
  ...props
}: React.ComponentProps<"h2"> & SectionHeadingOptions) {
  return (
    <div className="section-heading">
      <h2 {...props}>{children}</h2>
      {aside}
    </div>
  );
}
