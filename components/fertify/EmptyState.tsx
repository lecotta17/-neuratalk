type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export default function EmptyState({ title, description, action }: Props) {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-16 text-center">
      <h3 className="mb-2 font-satoshi text-lg font-bold text-ink">{title}</h3>
      {description ? (
        <p className="mb-5 max-w-md text-sm text-muted">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
