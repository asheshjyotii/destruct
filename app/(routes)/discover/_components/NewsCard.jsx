export default function NewsCard({ news, variant = "full" }) {
  const thumbnail = news.thumbnail?.original;
  return (
    <a href={news.url} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-lg border hover:shadow-sm">
      {thumbnail?.startsWith("https://") && (
        <img src={thumbnail} alt="" loading="lazy" className={`w-full object-cover ${variant === "compact" ? "h-44" : "h-64"}`} />
      )}
      <div className="p-4">
        <h2 className="font-bold">{news.title}</h2>
        <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{news.description}</p>
      </div>
    </a>
  );
}
