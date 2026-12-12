const formatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export default function PublicationDate({ date }: { date: string }) {
  return <time className="blog-date" dateTime={date}>{formatter.format(new Date(date))}</time>;
}
