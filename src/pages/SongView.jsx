import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import AudioPlayer from '../components/AudioPlayer.jsx';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { ArrowLeft, Gauge, Music, Clock, Download } from 'lucide-react';

export default function SongView() {
  const { songId } = useParams();
  const [song, setSong] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSong = async () => {
      const { data } = await supabase.from('songs').select('*').eq('id', songId).single();
      setSong(data);
      setLoading(false);
    };
    fetchSong();
  }, [songId]);
  
  if (loading) return <div className="py-5"><LoadingSpinner /></div>;
  if (!song) return <p className="text-center text-muted py-5">Song not found.</p>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <Container style={{ maxWidth: '1200px' }} className="py-3 py-md-5">
        <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center mb-2">
                <Link to={`/category/${encodeURIComponent(song.category)}`} className="back-link-pill">
                  <ArrowLeft size={16} />
                  <span className="d-none d-sm-inline">Back to Category</span>
                  <span className="d-sm-none">Back</span>
                </Link>
            </div>
            <div className="text-center">
                <h1 className="secondary-title display-4">{song.title}</h1>
            </div>
        </div>
        
        <div className="song-meta-container my-4">
          {song.scale && (<div className="song-meta-item"><Music /><span>{song.scale}</span></div>)}
          {song.tempo && (<div className="song-meta-item"><Gauge /><span>{song.tempo} bpm</span></div>)}
          {song.signature && (<div className="song-meta-item"><Clock /><span>{song.signature}</span></div>)}
        </div>
        
        {song.audio_url && <AudioPlayer src={song.audio_url} />}

        <Row className="justify-content-center my-4">
            <Col xs={12} md={8} lg={6}>
                <div className="d-grid gap-2">
                    {song.ppt_url && (
                        <Button
                        as="a"
                        href={song.ppt_url}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        variant="primary"
                        size="lg"
                        className="w-100 pill-button d-flex align-items-center justify-content-center"
                        >
                        <Download size={20} className="me-2" />
                        Download Presentation
                        </Button>
                    )}
                </div>
            </Col>
        </Row>
        
        <Row className="mt-4 g-4">
            <Col xs={12}>
                <div className="lyrics-container">
                    <div
                        className="lyrics-content"
                        dangerouslySetInnerHTML={{ __html: song.lyrics }}
                    />
                </div>
            </Col>
        </Row>
      </Container>
    </motion.div>
  );
}