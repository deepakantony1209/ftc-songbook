import { Link } from 'react-router-dom';

const ArrowIcon = () => (
  <svg className="arrow-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
);

export default function SongCard({ song }) {
  return (
    <Link
      to={`/song/${song.id}`}
      className="d-flex justify-content-between align-items-center p-3 apple-card"
    >
      <h3 className="song-card-title">{song.title}</h3>
      <ArrowIcon />
    </Link>
  );
}
