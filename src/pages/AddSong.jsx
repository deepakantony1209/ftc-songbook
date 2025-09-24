import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { Container, Form, Button, Alert, Spinner, Row, Col } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { categories } from '../data';
import { FileUp, Save } from 'lucide-react';

// Helper function to sanitize the string for a URL-safe file path
const sanitizeStringForUrl = (str) => {
  return str.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
};

// Dropdown options for Key and Mode
const keyOptions = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'C#', 'F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Cb'];
const modeOptions = ['Major', 'Minor'];
const signatureOptions = ['4/4', '3/4', '6/8', '2/4', '12/8', '5/4'];

export default function AddSong() {
  const [title, setTitle] = useState('');
  const [lyrics, setLyrics] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || '');
  const [tempo, setTempo] = useState('');
  const [key, setKey] = useState('');
  const [mode, setMode] = useState('');
  const [signature, setSignature] = useState('');
  const [pptFile, setPptFile] = useState(null);
  const [mp3File, setMp3File] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const navigate = useNavigate();
  const fileInputPptRef = useRef(null);
  const fileInputMp3Ref = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    // Get the current logged-in user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        setError('You must be logged in to add a song.');
        setLoading(false);
        return;
    }

    // Initial validation - only title and category are now required
    if (!title || !category) {
      setError('Please fill in the Song Title and select a Category.');
      setLoading(false);
      return;
    }

    // MP3 file size validation (1MB = 1048576 bytes) - only if file exists
    if (mp3File && mp3File.size < 1048576) {
      setError('The MP3 file must be larger than 1MB.');
      setLoading(false);
      return;
    }

    let pptUrl = null;
    let audioUrl = null;
    
    // Combine key and mode into a single scale string
    const finalScale = key && mode ? `${key} ${mode}` : null;

    try {
      // Sanitize the category name to create a valid folder path
      const sanitizedCategory = sanitizeStringForUrl(category);

      // Conditionally upload PowerPoint file
      if (pptFile) {
        const pptFilePath = `${sanitizedCategory}/${Date.now()}_${pptFile.name}`;
        const { error: pptError } = await supabase.storage
          .from('songs')
          .upload(pptFilePath, pptFile);
        if (pptError) throw pptError;
        const { data: { publicUrl } } = supabase.storage.from('songs').getPublicUrl(pptFilePath);
        pptUrl = publicUrl;
      }
      
      // Conditionally upload MP3 file
      if (mp3File) {
        const mp3FilePath = `${sanitizedCategory}/${Date.now()}_${mp3File.name}`;
        const { error: mp3Error } = await supabase.storage
          .from('songs')
          .upload(mp3FilePath, mp3File);
        if (mp3Error) throw mp3Error;
        const { data: { publicUrl } } = supabase.storage.from('songs').getPublicUrl(mp3FilePath);
        audioUrl = publicUrl;
      }

      // Insert new song record into the database
      const { data, error: insertError } = await supabase
        .from('songs')
        .insert([
          {
            title: title,
            category: category,
            lyrics: lyrics,
            tempo: tempo || null,
            scale: finalScale,
            signature: signature || null,
            ppt_url: pptUrl,
            audio_url: audioUrl,
            user_id: user.id // Add the user_id here
          },
        ])
        .select();

      if (insertError) throw insertError;

      setSuccess('Song added successfully!');
      setLoading(false);
      navigate(`/song/${data[0].id}`);

    } catch (err) {
      console.error('Error adding song:', err);
      setError(`Failed to add song: ${err.message}`);
      setLoading(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <Container style={{ maxWidth: '800px' }} className="py-5">
        <h1 className="secondary-title mb-4">Add a New Song</h1>
        
        {error && <Alert variant="danger" className="mb-3">{error}</Alert>}
        {success && <Alert variant="success" className="mb-3">{success}</Alert>}

        <Form onSubmit={handleSubmit} className="apple-card p-4">
          <Form.Group className="mb-3">
            <Form.Label>Song Title</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter song title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={loading}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Lyrics</Form.Label>
            <Form.Control
              as="textarea"
              rows={10}
              placeholder="Enter song lyrics"
              value={lyrics}
              onChange={(e) => setLyrics(e.target.value)}
              disabled={loading}
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Category</Form.Label>
            <Form.Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading}
              required
            >
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          
          <Row className="mb-3">
            <Col md={4}>
              <Form.Group>
                <Form.Label>Tempo (bpm)</Form.Label>
                <Form.Control
                  type="number"
                  placeholder="e.g., 120"
                  value={tempo}
                  onChange={(e) => setTempo(e.target.value)}
                  disabled={loading}
                />
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Scale</Form.Label>
                <Row className="g-1">
                  <Col>
                    <Form.Select
                      value={key}
                      onChange={(e) => setKey(e.target.value)}
                      disabled={loading}
                    >
                      <option value="">Key</option>
                      {keyOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </Form.Select>
                  </Col>
                  <Col>
                    <Form.Select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      disabled={loading}
                    >
                      <option value="">Mode</option>
                      {modeOptions.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </Form.Select>
                  </Col>
                </Row>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Signature</Form.Label>
                <Form.Select
                  value={signature}
                  onChange={(e) => setSignature(e.target.value)}
                  disabled={loading}
                >
                  <option value="">Select Signature</option>
                  {signatureOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Form.Group controlId="pptFile" className="mb-3">
            <Form.Label>Upload PowerPoint File (.ppt, .pptx) - Optional</Form.Label>
            <Form.Control
              type="file"
              accept=".ppt,.pptx"
              ref={fileInputPptRef}
              onChange={(e) => setPptFile(e.target.files[0])}
              disabled={loading}
            />
          </Form.Group>

          <Form.Group controlId="mp3File" className="mb-4">
            <Form.Label>Upload Audio File (.mp3) - Optional &gt; 1MB</Form.Label>
            <Form.Control
              type="file"
              accept=".mp3"
              ref={fileInputMp3Ref}
              onChange={(e) => setMp3File(e.target.files[0])}
              disabled={loading}
            />
          </Form.Group>

          <Button
            variant="primary"
            type="submit"
            className="w-100 pill-button d-flex align-items-center justify-content-center"
            disabled={loading}
          >
            {loading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Uploading...
              </>
            ) : (
              <>
                <Save size={16} className="me-2" />
                Add Song
              </>
            )}
          </Button>
        </Form>
      </Container>
    </motion.div>
  );
}