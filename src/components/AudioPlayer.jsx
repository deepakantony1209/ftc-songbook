import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Rewind, FastForward } from 'lucide-react';

// Helper function to format time
const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
};

export default function AudioPlayer({ src }) {
    const audioRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [volume, setVolume] = useState(1);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [loopA, setLoopA] = useState(null);
    const [loopB, setLoopB] = useState(null);
  
    useEffect(() => {
      const audio = audioRef.current;
      
      const setAudioData = () => {
        setDuration(audio.duration);
        setCurrentTime(audio.currentTime);
      }
  
      const handleTimeUpdate = () => {
        if (loopA !== null && loopB !== null && audio.currentTime >= loopB) {
          audio.currentTime = loopA;
        }
        setCurrentTime(audio.currentTime);
      };
  
      const handleEnded = () => setIsPlaying(false);
  
      audio.addEventListener('loadeddata', setAudioData);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', handleEnded);
  
      return () => {
        audio.removeEventListener('loadeddata', setAudioData);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', handleEnded);
      }
    }, [loopA, loopB]);
  
    const seek = useCallback((time) => {
        audioRef.current.currentTime = time;
        setCurrentTime(time);
    }, []);

    const togglePlayPause = useCallback(() => {
      if (audioRef.current.paused) {
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    }, []);
    
    const rewind = useCallback(() => seek(Math.max(0, audioRef.current.currentTime - 10)), [seek]);
    const fastForward = useCallback(() => seek(Math.min(audioRef.current.duration, audioRef.current.currentTime + 10)), [seek]);
  
    // Keyboard Shortcuts Effect
    useEffect(() => {
      const handleKeyDown = (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
        switch (e.code) {
          case 'Space':
            e.preventDefault();
            togglePlayPause();
            break;
          case 'ArrowLeft':
            rewind();
            break;
          case 'ArrowRight':
            fastForward();
            break;
        }
      };
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [togglePlayPause, rewind, fastForward]); // Correctly add dependencies
  
    const handleSeek = (e) => seek(Number(e.target.value));
  
    const handleVolumeChange = (e) => {
      const newVolume = Number(e.target.value);
      audioRef.current.volume = newVolume;
      setVolume(newVolume);
    };
  
    const handlePlaybackRateChange = (e) => {
        const newRate = Number(e.target.value);
        audioRef.current.playbackRate = newRate;
        setPlaybackRate(newRate);
    };
    
    const setLoopPoint = (point) => {
      if (point === 'A') {
        setLoopA(currentTime);
        if (loopB !== null && currentTime >= loopB) setLoopB(null);
      } else {
        if (currentTime > loopA) setLoopB(currentTime);
      }
    }
  
    const clearLoop = () => {
      setLoopA(null);
      setLoopB(null);
    }
  
    return (
      <div className="audio-player mt-5">
        <audio ref={audioRef} src={src}></audio>
        
        <div className="audio-player-controls mb-3">
          <button onClick={rewind} className="control-button"><Rewind size={22} /></button>
          <button onClick={togglePlayPause} className="control-button">
            {isPlaying ? <Pause size={30} /> : <Play size={30} />}
          </button>
          <button onClick={fastForward} className="control-button"><FastForward size={22} /></button>
          
          <span className="time-display d-none d-sm-block">{formatTime(currentTime)}</span>
          <div className="seek-slider">
            <input 
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              onChange={handleSeek}
            />
            {loopA !== null && <div className="loop-marker" style={{left: `${(loopA/duration)*100}%`}}></div>}
            {loopB !== null && <div className="loop-marker" style={{left: `${(loopB/duration)*100}%`}}></div>}
            {loopA !== null && loopB !== null && <div className="loop-region" style={{left: `${(loopA/duration)*100}%`, width: `${((loopB-loopA)/duration)*100}%`}}></div>}
          </div>
          <span className="time-display d-none d-sm-block">{formatTime(duration)}</span>
          <div className="d-none d-md-flex align-items-center gap-2">
              {volume > 0 ? <Volume2 size={20}/> : <VolumeX size={20}/>}
              <input 
                type="range" 
                min="0" max="1" step="0.05" 
                value={volume}
                onChange={handleVolumeChange}
                style={{width: '80px'}}
              />
          </div>
        </div>
  
        <div className="d-flex flex-column flex-md-row justify-content-center align-items-center gap-3 gap-md-4 pt-3">
            <div className="d-flex align-items-center gap-2">
                <span className="practice-controls">Loop:</span>
                <button className={`loop-button ${loopA !== null ? 'active' : ''}`} onClick={() => setLoopPoint('A')}>Set A</button>
                <button className={`loop-button ${loopB !== null ? 'active' : ''}`} onClick={() => setLoopPoint('B')} disabled={loopA === null}>Set B</button>
                <button className="control-button" onClick={clearLoop}><RotateCcw size={18}/></button>
            </div>
            <div className="d-flex align-items-center gap-2 practice-controls">
                <span>Speed:</span>
                <select value={playbackRate} onChange={handlePlaybackRateChange}>
                    <option value="0.5">0.5x</option>
                    <option value="0.75">0.75x</option>
                    <option value="1">1x</option>
                    <option value="1.25">1.25x</option>
                    <option value="1.5">1.5x</option>
                </select>
            </div>
        </div>
      </div>
    );
  }

