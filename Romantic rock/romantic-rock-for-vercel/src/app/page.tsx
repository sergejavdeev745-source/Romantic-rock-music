'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Music, History, Crown, Headphones, Play, Pause, Trash2, Loader2, Lock, Key, Flame, Zap, Sparkles, Eye } from 'lucide-react'
import Image from 'next/image'

type View = 'home' | 'admin' | 'listener' | 'login' | 'tarot'

interface TarotCard {
  id: number
  name: string
  emoji: string
  meaning: string
}

interface TarotResult {
  cards: TarotCard[]
  reading: string
  question: string
}

interface Track {
  id: string
  title: string
  filename: string
  createdAt: string
}

const ADMIN_PASSWORD = 'SergeiRock2026'

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('home')
  const [tracks, setTracks] = useState<Track[]>([])
  const [uploadingTrack, setUploadingTrack] = useState(false)
  const [loading, setLoading] = useState(false)
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [loginLoading, setLoginLoading] = useState(false)
  const [tarotQuestion, setTarotQuestion] = useState('')
  const [tarotSpread, setTarotSpread] = useState<'single' | 'three'>('single')
  const [tarotResult, setTarotResult] = useState<TarotResult | null>(null)
  const [tarotLoading, setTarotLoading] = useState(false)
  const [cardsRevealed, setCardsRevealed] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      const tracksRes = await fetch('/api/tracks')
      const tracksData = await tracksRes.json()
      setTracks(tracksData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (currentView !== 'home' && currentView !== 'login') {
      fetchData()
    }
  }, [currentView])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.play().catch(console.error)
    } else {
      audio.pause()
    }
  }, [isPlaying])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !currentTrack) return

    audio.src = `/uploads/tracks/${currentTrack.filename}`
    audio.load()

    if (isPlaying) {
      const playPromise = audio.play()
      if (playPromise !== undefined) {
        playPromise.catch(console.error)
      }
    }
  }, [currentTrack])

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.src = ''
      }
    }
  }, [currentView])

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setLoginLoading(true)
    setPasswordError('')

    setTimeout(() => {
      if (password === ADMIN_PASSWORD) {
        setCurrentView('admin')
        setPassword('')
      } else {
        setPasswordError('Неверный пароль!')
      }
      setLoginLoading(false)
    }, 500)
  }

  const handleTrackUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setUploadingTrack(true)

    const form = e.target as HTMLFormElement
    const title = (form.elements.namedItem('trackTitle') as HTMLInputElement).value
    const file = (form.elements.namedItem('trackFile') as HTMLInputElement).files?.[0]

    if (!title || !file) {
      alert('Пожалуйста, заполните все поля')
      setUploadingTrack(false)
      return
    }

    const formData = new FormData()
    formData.append('title', title)
    formData.append('file', file)

    try {
      const res = await fetch('/api/tracks', {
        method: 'POST',
        body: formData
      })

      if (res.ok) {
        form.reset()
        fetchData()
        alert('Трек успешно загружен!')
      } else {
        alert('Ошибка при загрузке трека')
      }
    } catch (error) {
      console.error('Error uploading track:', error)
      alert('Ошибка при загрузке трека')
    } finally {
      setUploadingTrack(false)
    }
  }

  const handleDeleteTrack = async (id: string) => {
    if (!confirm('Удалить этот трек?')) return

    try {
      const res = await fetch(`/api/tracks/${id}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        fetchData()
        if (currentTrack?.id === id) {
          setCurrentTrack(null)
          setIsPlaying(false)
        }
      } else {
        alert('Ошибка при удалении')
      }
    } catch (error) {
      console.error('Error deleting track:', error)
      alert('Ошибка при удалении')
    }
  }

  const playTrack = (track: Track) => {
    if (currentTrack?.id === track.id) {
      setIsPlaying(!isPlaying)
    } else {
      setCurrentTrack(track)
      setIsPlaying(true)
    }
  }

  const togglePlay = () => {
    setIsPlaying(!isPlaying)
  }

  const handleTarotReading = async () => {
    setTarotLoading(true)
    setTarotResult(null)
    setCardsRevealed(false)

    try {
      const res = await fetch('/api/tarot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: tarotQuestion,
          spread: tarotSpread
        })
      })

      const data = await res.json()
      setTarotResult(data)

      setTimeout(() => setCardsRevealed(true), 500)
    } catch (error) {
      console.error('Tarot error:', error)
    } finally {
      setTarotLoading(false)
    }
  }

  // ==================== LOGIN VIEW ====================
  if (currentView === 'login') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-950/20 via-transparent to-amber-950/20"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>

        <div className="relative flex-1 flex items-center justify-center px-4">
          <Card className="w-full max-w-md bg-zinc-900/80 backdrop-blur-xl border-2 border-amber-500/30 shadow-2xl shadow-amber-500/10">
            <CardHeader className="space-y-4">
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-gradient-to-br from-amber-500 to-rose-600 rounded-full flex items-center justify-center shadow-lg shadow-amber-500/30">
                  <Lock className="w-10 h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl text-white text-center">
                Вход в Админ Панель
              </CardTitle>
              <CardDescription className="text-zinc-400 text-center">
                Введите пароль для доступа к управлению
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm text-zinc-300 flex items-center gap-2">
                    <Key className="w-4 h-4" />
                    Пароль
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Введите пароль"
                    className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all"
                    autoFocus
                  />
                  {passwordError && (
                    <p className="text-red-500 text-sm flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      {passwordError}
                    </p>
                  )}
                </div>
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setCurrentView('home')}
                    className="flex-1 border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                    disabled={loginLoading}
                  >
                    ← Назад
                  </Button>
                  <Button
                    type="submit"
                    disabled={loginLoading}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-rose-600 hover:from-amber-700 hover:to-rose-700 text-white"
                  >
                    {loginLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Проверка...
                      </>
                    ) : (
                      <>
                        <Crown className="w-4 h-4 mr-2" />
                        Войти
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ==================== ADMIN VIEW ====================
  if (currentView === 'admin') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950/10 via-transparent to-rose-950/10"></div>
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-amber-500/5 to-transparent"></div>

        <header className="relative border-b border-zinc-800 bg-zinc-950/50 backdrop-blur">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-rose-600 rounded-full flex items-center justify-center">
                <Crown className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">Romantic Rock Music</h1>
            </div>
            <Button
              variant="outline"
              onClick={() => setCurrentView('home')}
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              ← Назад
            </Button>
          </div>
        </header>

        <main className="relative flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Crown className="w-8 h-8 text-amber-500" />
              <h2 className="text-3xl font-bold text-white">Админ Панель</h2>
              <Sparkles className="w-6 h-6 text-rose-500" />
            </div>

            <div className="grid md:grid-cols-1 gap-6">
              <Card className="bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-rose-500/30 transition-all">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-rose-700 rounded-lg flex items-center justify-center">
                      <Music className="w-4 h-4 text-white" />
                    </div>
                    Загрузить трек
                  </CardTitle>
                  <CardDescription className="text-zinc-400">
                    Добавьте новый музыкальный трек
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTrackUpload} className="space-y-4">
                    <input
                      name="trackTitle"
                      type="text"
                      placeholder="Название трека"
                      required
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                    />
                    <input
                      name="trackFile"
                      type="file"
                      accept="audio/*"
                      required
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-zinc-300 focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                    />
                    <Button
                      type="submit"
                      disabled={uploadingTrack}
                      className="w-full bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-700 hover:to-rose-800 text-white"
                    >
                      {uploadingTrack ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Music className="w-4 h-4 mr-2" />
                      )}
                      {uploadingTrack ? 'Загрузка...' : 'Загрузить трек'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            <div className="mt-8">
              <Card className="bg-zinc-900/50 backdrop-blur border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-rose-700 rounded-lg flex items-center justify-center">
                      <Music className="w-4 h-4 text-white" />
                    </div>
                    Мои треки
                  </CardTitle>
                  <CardDescription className="text-zinc-400">
                    Управление треками
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
                    </div>
                  ) : tracks.length === 0 ? (
                    <p className="text-zinc-500 text-center py-8">
                      Пока нет загруженных треков
                    </p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {tracks.map((track) => (
                        <div
                          key={track.id}
                          className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg hover:bg-zinc-700/50 transition-colors"
                        >
                          <div className="flex-1 truncate">
                            <p className="text-white font-medium truncate">
                              {track.title}
                            </p>
                            <p className="text-zinc-500 text-xs">
                              {new Date(track.createdAt).toLocaleDateString('ru-RU')}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTrack(track.id)}
                            className="text-red-500 hover:text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    )
  }

  // ==================== LISTENER VIEW ====================
  if (currentView === 'listener') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-950/10 via-transparent to-amber-950/10"></div>
        <div className="absolute top-0 left-0 right-0 h-96 bg-gradient-to-b from-rose-500/5 to-transparent"></div>

        {/* Decorative background image */}
        <div className="absolute top-0 left-0 right-0 h-64 opacity-20 pointer-events-none">
          <Image
            src="/images/rock-concert.png"
            alt="Rock background"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-zinc-950"></div>
        </div>

        <header className="relative border-b border-zinc-800 bg-zinc-950/50 backdrop-blur z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-rose-500/50">
                <Image src="/images/headphones-rock.png" alt="Logo" width={40} height={40} className="object-cover" />
              </div>
              <h1 className="text-2xl font-bold text-white">Romantic Rock Music</h1>
            </div>
            <Button
              variant="outline"
              onClick={() => setCurrentView('home')}
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              ← Назад
            </Button>
          </div>
        </header>

        <main className="relative flex-1 container mx-auto px-4 py-8 pb-32 z-10">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Headphones className="w-8 h-8 text-rose-500" />
              <h2 className="text-3xl font-bold text-white">Музыка для вас</h2>
              <Sparkles className="w-6 h-6 text-amber-500" />
            </div>

            <Card className="bg-zinc-900/50 backdrop-blur border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-rose-700 rounded-lg flex items-center justify-center">
                    <Music className="w-4 h-4 text-white" />
                  </div>
                  Мои треки
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 text-zinc-500 animate-spin" />
                  </div>
                ) : tracks.length === 0 ? (
                  <p className="text-zinc-500 text-center py-8">
                    Скоро здесь появится музыка...
                  </p>
                ) : (
                  <div className="space-y-3">
                    {tracks.map((track) => (
                      <div
                        key={track.id}
                        onClick={() => playTrack(track)}
                        className="flex items-center p-4 bg-zinc-800/50 rounded-lg hover:bg-zinc-700/50 transition-colors cursor-pointer"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 mr-3"
                          onClick={(e) => {
                            e.stopPropagation()
                            playTrack(track)
                          }}
                        >
                          {currentTrack?.id === track.id && isPlaying ? (
                            <Pause className="w-5 h-5" />
                          ) : (
                            <Play className="w-5 h-5" />
                          )}
                        </Button>
                        <div className="flex-1 truncate">
                          <p className="text-white font-medium truncate">
                            {track.title}
                          </p>
                          <p className="text-zinc-500 text-xs">
                            {new Date(track.createdAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                        {currentTrack?.id === track.id && isPlaying && (
                          <div className="flex gap-1 ml-3">
                            <div className="w-1 bg-rose-500 rounded-full animate-pulse" style={{ height: '16px', animationDelay: '0ms' }}></div>
                            <div className="w-1 bg-rose-500 rounded-full animate-pulse" style={{ height: '24px', animationDelay: '150ms' }}></div>
                            <div className="w-1 bg-rose-500 rounded-full animate-pulse" style={{ height: '12px', animationDelay: '300ms' }}></div>
                            <div className="w-1 bg-rose-500 rounded-full animate-pulse" style={{ height: '20px', animationDelay: '450ms' }}></div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </main>

        {/* Audio Player - фиксированный внизу */}
        {currentTrack && (
          <div className="fixed bottom-0 left-0 right-0 bg-zinc-950/95 backdrop-blur-lg border-t border-zinc-800 p-4 z-50">
            <div className="container mx-auto max-w-4xl flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={togglePlay}
                className="text-rose-500 hover:text-rose-400 hover:bg-rose-500/10"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6" />
                ) : (
                  <Play className="w-6 h-6" />
                )}
              </Button>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">{currentTrack.title}</p>
                <p className="text-zinc-500 text-sm">Sergei Romantic</p>
              </div>
              <audio
                ref={audioRef}
                src={`/uploads/tracks/${currentTrack.filename}`}
                preload="auto"
                onEnded={() => setIsPlaying(false)}
              />
            </div>
          </div>
        )}
      </div>
    )
  }

  // ==================== TAROT VIEW ====================
  if (currentView === 'tarot') {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-zinc-950 via-purple-950/30 to-zinc-950 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-950/20 via-transparent to-amber-950/20"></div>
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl"></div>

        <header className="relative border-b border-zinc-800 bg-zinc-950/50 backdrop-blur z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-purple-500/50">
                <Image src="/images/tarot-icon.png" alt="Tarot" width={40} height={40} className="object-cover" />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-amber-400 bg-clip-text text-transparent">
                Гадание на Таро
              </h1>
            </div>
            <Button
              variant="outline"
              onClick={() => { setCurrentView('home'); setTarotResult(null); setCardsRevealed(false) }}
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
            >
              ← Назад
            </Button>
          </div>
        </header>

        <main className="relative flex-1 container mx-auto px-4 py-8 z-10">
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Вопрос */}
            <Card className="bg-zinc-900/50 backdrop-blur border-purple-500/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Eye className="w-5 h-5 text-purple-400" />
                  Задайте ваш вопрос
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <input
                  type="text"
                  value={tarotQuestion}
                  onChange={(e) => setTarotQuestion(e.target.value)}
                  placeholder="О чём вы хотите узнать?..."
                  className="w-full bg-zinc-800 border border-purple-500/30 rounded-lg px-4 py-3 text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all"
                />

                <div className="flex gap-3">
                  <Button
                    variant={tarotSpread === 'single' ? 'default' : 'outline'}
                    onClick={() => setTarotSpread('single')}
                    className={tarotSpread === 'single'
                      ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white'
                      : 'border-purple-500/30 text-purple-300 hover:bg-purple-500/10'}
                  >
                    🃏 Одна карта
                  </Button>
                  <Button
                    variant={tarotSpread === 'three' ? 'default' : 'outline'}
                    onClick={() => setTarotSpread('three')}
                    className={tarotSpread === 'three'
                      ? 'bg-gradient-to-r from-amber-600 to-purple-700 text-white'
                      : 'border-purple-500/30 text-purple-300 hover:bg-purple-500/10'}
                  >
                    🃏🃏🃏 Три карты
                  </Button>
                </div>

                <Button
                  onClick={handleTarotReading}
                  disabled={tarotLoading}
                  className="w-full bg-gradient-to-r from-purple-600 via-amber-600 to-purple-600 hover:from-purple-700 hover:via-amber-700 hover:to-purple-700 text-white text-lg py-6 rounded-xl"
                >
                  {tarotLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Карты тасуются...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Гадать
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Результат */}
            {tarotResult && (
              <div className="space-y-6 animate-in fade-in duration-700">
                <div className={`flex justify-center gap-4 ${tarotSpread === 'three' ? 'flex-col sm:flex-row' : ''}`}>
                  {tarotResult.cards.map((card, index) => (
                    <div
                      key={card.id}
                      className={`relative cursor-pointer transition-all duration-700 ${cardsRevealed ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
                      style={{ transitionDelay: `${index * 300}ms` }}
                    >
                      <div className={`w-36 h-56 rounded-xl border-2 flex flex-col items-center justify-center p-4 transition-all duration-500
                        ${cardsRevealed
                          ? 'bg-gradient-to-br from-purple-900/80 to-zinc-900 border-purple-400/50 shadow-lg shadow-purple-500/20'
                          : 'bg-gradient-to-br from-zinc-800 to-zinc-900 border-zinc-600'}`}
                      >
                        <span className="text-5xl mb-3">{cardsRevealed ? card.emoji : '🂠'}</span>
                        <p className="text-white font-bold text-center text-sm">{cardsRevealed ? card.name : '???'}</p>
                        {cardsRevealed && tarotSpread === 'three' && (
                          <p className="text-purple-300 text-xs mt-1">
                            {index === 0 ? 'Прошлое' : index === 1 ? 'Настоящее' : 'Будущее'}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <Card className={`bg-zinc-900/50 backdrop-blur border-purple-500/20 transition-all duration-700 ${cardsRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <Flame className="w-5 h-5 text-purple-400" />
                      Расклад
                    </CardTitle>
                    <CardDescription className="text-purple-300 italic">
                      &quot;{tarotResult.question}&quot;
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="text-zinc-300 leading-relaxed whitespace-pre-line">
                      {tarotResult.reading}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>

        <footer className="relative border-t border-zinc-800 bg-zinc-950/50 backdrop-blur mt-auto z-10">
          <div className="container mx-auto px-4 py-6 text-center">
            <p className="text-zinc-500 text-sm">
              🔮 Гадание на Таро — Romantic Rock Music — Sergei Romantic
            </p>
          </div>
        </footer>
      </div>
    )
  }

  // ==================== HOME VIEW ====================
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-rose-950/20 via-transparent to-amber-950/20"></div>
      <div className="absolute top-20 left-10 w-72 h-72 bg-rose-500/10 rounded-full blur-3xl"></div>
      <div className="absolute top-40 right-20 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-40 left-1/4 w-80 h-80 bg-gradient-to-br from-rose-500/10 to-amber-500/10 rounded-full blur-3xl"></div>

      <header className="relative border-b border-zinc-800 bg-zinc-950/50 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-center gap-3">
            <Flame className="w-8 h-8 text-rose-500" />
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 bg-clip-text text-transparent">
              Romantic Rock Music
            </h1>
            <Flame className="w-8 h-8 text-amber-500" />
          </div>
        </div>
      </header>

      <main className="relative flex-1 container mx-auto px-4 py-12 z-10">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero Section with Guitar Image */}
          <section className="text-center space-y-8">
            {/* Guitar hero image */}
            <div className="relative w-full max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-2xl shadow-rose-500/20 border border-zinc-800/50">
              <div className="relative aspect-video">
                <Image
                  src="/images/hero-guitar.png"
                  alt="Electric Guitar - Romantic Rock"
                  fill
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/30 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/40 to-transparent"></div>
              </div>
            </div>

            {/* Avatar & Name */}
            <div className="relative">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-gradient-to-r from-rose-500 to-amber-500 rounded-full blur-xl opacity-50"></div>
                <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-rose-500/50 shadow-2xl shadow-rose-500/30">
                  <Image src="/images/guitar-icon-amber.png" alt="Sergei Romantic" width={112} height={112} className="object-cover w-full h-full" />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-center gap-2">
                <Sparkles className="w-6 h-6 text-amber-500" />
                <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-zinc-200 to-white bg-clip-text text-transparent">
                  Sergei Romantic
                </h2>
                <Sparkles className="w-6 h-6 text-rose-500" />
              </div>
              <p className="text-xl md:text-2xl text-zinc-300 italic max-w-2xl mx-auto">
                &quot;Здесь живет музыка, которой нет на площадках&quot;
              </p>
            </div>
          </section>

          {/* Guitar-Shaped Entry Buttons */}
          <section className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            {/* Админ Button */}
            <button
              onClick={() => setCurrentView('login')}
              className="group relative w-full sm:w-56 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="relative bg-gradient-to-b from-amber-600 via-amber-700 to-amber-900 rounded-2xl p-[3px] shadow-2xl shadow-amber-500/30 group-hover:shadow-amber-500/50 transition-all">
                <div className="bg-gradient-to-b from-amber-600 to-amber-800 rounded-2xl px-6 py-8 flex flex-col items-center gap-4">
                  {/* Guitar shape icon */}
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400/50 shadow-lg shadow-amber-500/40 group-hover:shadow-amber-400/60 transition-all">
                      <Image src="/images/guitar-icon-amber.png" alt="Админ" width={64} height={64} className="object-cover w-full h-full" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center">
                      <Crown className="w-3.5 h-3.5 text-amber-900" />
                    </div>
                  </div>
                  <div className="text-center">
                    <span className="text-white text-xl font-bold block">Админ</span>
                    <span className="text-amber-200/70 text-xs">Управление</span>
                  </div>
                </div>
              </div>
            </button>

            {/* Слушатель Button */}
            <button
              onClick={() => setCurrentView('listener')}
              className="group relative w-full sm:w-56 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="relative bg-gradient-to-b from-rose-600 via-rose-700 to-rose-900 rounded-2xl p-[3px] shadow-2xl shadow-rose-500/30 group-hover:shadow-rose-500/50 transition-all">
                <div className="bg-gradient-to-b from-rose-600 to-rose-800 rounded-2xl px-6 py-8 flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-rose-400/50 shadow-lg shadow-rose-500/40 group-hover:shadow-rose-400/60 transition-all">
                      <Image src="/images/headphones-rock.png" alt="Слушатель" width={64} height={64} className="object-cover w-full h-full" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-rose-400 rounded-full flex items-center justify-center">
                      <Play className="w-3.5 h-3.5 text-rose-900" />
                    </div>
                  </div>
                  <div className="text-center">
                    <span className="text-white text-xl font-bold block">Слушатель</span>
                    <span className="text-rose-200/70 text-xs">Музыка</span>
                  </div>
                </div>
              </div>
            </button>

            {/* Таро Button */}
            <button
              onClick={() => setCurrentView('tarot')}
              className="group relative w-full sm:w-56 transition-all duration-300 hover:scale-105 active:scale-95"
            >
              <div className="relative bg-gradient-to-b from-purple-600 via-purple-700 to-purple-900 rounded-2xl p-[3px] shadow-2xl shadow-purple-500/30 group-hover:shadow-purple-500/50 transition-all">
                <div className="bg-gradient-to-b from-purple-600 to-purple-800 rounded-2xl px-6 py-8 flex flex-col items-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-purple-400/50 shadow-lg shadow-purple-500/40 group-hover:shadow-purple-400/60 transition-all">
                      <Image src="/images/tarot-icon.png" alt="Таро" width={64} height={64} className="object-cover w-full h-full" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-purple-400 rounded-full flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 text-purple-900" />
                    </div>
                  </div>
                  <div className="text-center">
                    <span className="text-white text-xl font-bold block">Таро</span>
                    <span className="text-purple-200/70 text-xs">Гадание</span>
                  </div>
                </div>
              </div>
            </button>
          </section>

          {/* Gallery Section */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative rounded-xl overflow-hidden h-48 shadow-xl shadow-rose-500/10 border border-zinc-800/30">
              <Image
                src="/images/romantic-guitar.png"
                alt="Romantic Guitar"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <p className="text-white font-bold text-lg">Romantic Rock</p>
                <p className="text-zinc-300 text-sm">Музыка с душой</p>
              </div>
            </div>
            <div className="relative rounded-xl overflow-hidden h-48 shadow-xl shadow-amber-500/10 border border-zinc-800/30">
              <Image
                src="/images/rock-concert.png"
                alt="Rock Concert"
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 to-transparent"></div>
              <div className="absolute bottom-4 left-4">
                <p className="text-white font-bold text-lg">Live Energy</p>
                <p className="text-zinc-300 text-sm">Рок-энергия</p>
              </div>
            </div>
          </section>

          {/* History Section */}
          <section>
            <Card className="bg-zinc-900/50 backdrop-blur border-zinc-800 hover:border-zinc-700 transition-all">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2 text-2xl">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-rose-600 rounded-lg flex items-center justify-center">
                    <History className="w-5 h-5 text-white" />
                  </div>
                  История создания
                </CardTitle>
              </CardHeader>
              <CardContent className="text-zinc-300 space-y-4">
                <p>
                  Этот проект родился из страсти к музыке и желания делиться творчеством
                  напрямую со слушателями, минуя границы и ограничения стриминговых платформ.
                </p>
                <p>
                  <strong className="bg-gradient-to-r from-amber-500 to-rose-500 bg-clip-text text-transparent">Romantic Rock Music</strong> — это пространство,
                  где каждый звук создан с душой, где рок-энергия встречается с романтикой,
                  а музыка говорит на языке чувств.
                </p>
                <p>
                  Здесь вы найдёте эксклюзивные треки, которые нигде больше не услышите.
                  Это моя история, рассказанная через музыку — и я рад, что вы стали её частью.
                </p>
              </CardContent>
            </Card>
          </section>
        </div>
      </main>

      <footer className="relative border-t border-zinc-800 bg-zinc-950/50 backdrop-blur mt-auto z-10">
        <div className="container mx-auto px-4 py-6 text-center">
          <div className="flex items-center justify-center gap-2 text-zinc-500">
            <Flame className="w-4 h-4 text-rose-500" />
            <p>
              © {new Date().getFullYear()} Romantic Rock Music — Sergei Romantic
            </p>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
        </div>
      </footer>
    </div>
  )
}
