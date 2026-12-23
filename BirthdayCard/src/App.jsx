import { useEffect, useRef, useState } from 'react'

function publicAsset(path) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`
}

function shufflePhotos(photos) {
  const shuffled = [...photos]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1))
    const currentPhoto = shuffled[index]
    shuffled[index] = shuffled[swapIndex]
    shuffled[swapIndex] = currentPhoto
  }
  return shuffled
}

function App() {
  const [playing, setPlaying] = useState(false)
  const [musicError, setMusicError] = useState(false)
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState('')
  const audioRef = useRef(null)

  useEffect(() => {
    let active = true

    fetch(publicAsset('/photos.json'))
      .then((response) => {
        if (!response.ok) throw new Error(`Photo list request failed (${response.status})`)
        return response.json()
      })
      .then((photoList) => {
        const selectedPhotos = photoList.filter(
          (_, index) => index !== 5 && index !== photoList.length - 2,
        )
        if (active) setPhotos(shufflePhotos(selectedPhotos))
      })
      .catch((error) => {
        console.error('Could not load the birthday photo list:', error)
        if (active) setPhotoError('Photos could not be loaded.')
      })

    return () => {
      active = false
    }
  }, [])

  async function toggleMusic() {
    const audio = audioRef.current
    if (!audio) return

    if (playing) {
      audio.pause()
      setPlaying(false)
      return
    }

    try {
      await audio.play()
      setPlaying(true)
      setMusicError(false)
    } catch (error) {
      console.error('Could not play birthday music:', error)
      setMusicError(true)
    }
  }

  return (
    <main className="page">
      <audio ref={audioRef} src={publicAsset('/song.mp3')} loop preload="none" />
      <article className="birthday-card">
        <button
          className="music-button"
          onClick={toggleMusic}
          aria-pressed={playing}
          aria-label={playing ? 'Pause birthday song' : 'Play birthday song'}
        >
          <span aria-hidden="true">{playing ? 'Ⅱ' : '♫'}</span>
          {playing ? 'Pause song' : 'Play song'}
        </button>
        {musicError && (
          <p className="music-error" role="status">
            Check that public/song.mp3 is present.
          </p>
        )}

        <div className="unicorn" aria-hidden="true">🦄</div>
        <p className="eyebrow">A special day for a special girl</p>
        <h1>Happy Birthday <span>Hiza!</span></h1>
        <p className="age">You’re 8 today! <span aria-hidden="true">♡</span></p>

        <div className="divider" aria-hidden="true">✦ &nbsp; ✦ &nbsp; ✦</div>

        <section className="wish">
          <h2>A little wish for you</h2>
          <p>
            Happy birthday! May Allah bless you with good health, happiness and
            a long, beautiful life. May He increase you in knowledge and iman,
            protect you always.
          </p>
        </section>

        {photos.length > 0 && (
          <section className="memories" aria-label="Birthday photos">
            <h2>Your happy memories</h2>
            <div className="photo-grid">
              {photos.map((photo) => (
                <figure className="photo" key={photo.src}>
                  <img src={publicAsset(photo.src)} alt={photo.alt} loading="lazy" />
                </figure>
              ))}
            </div>
          </section>
        )}
        {photoError && <p className="photo-error" role="status">{photoError}</p>}

        <footer>With lots of love, <strong>ASLAM</strong> ♡</footer>
      </article>
    </main>
  )
}

export default App
