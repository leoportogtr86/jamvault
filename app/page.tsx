"use client";

import { useEffect, useMemo, useState } from "react";
import { realBookStandards } from "./realbook";
import { keyOptions, styleOptions, tracks } from "./tracks";

const navItems = ["Explorar", "Real Book", "Minha coleção", "Rotinas"];
const alphabet = ["Todos", ...Array.from({ length: 26 }, (_, index) => String.fromCharCode(65 + index))];

function formatDuration(seconds: number | null) {
  if (!seconds) return "duração n/i";
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function Home() {
  const [activeNav, setActiveNav] = useState("Explorar");
  const [style, setStyle] = useState("Todos");
  const [keyName, setKeyName] = useState("Todas");
  const [tempo, setTempo] = useState("Todos");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(tracks[0]);
  const [dailyTrack, setDailyTrack] = useState<(typeof tracks)[number] | null>(null);
  const [playRequest, setPlayRequest] = useState(0);
  const [visible, setVisible] = useState(12);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [standardSearch, setStandardSearch] = useState("");
  const [standardLetter, setStandardLetter] = useState("Todos");
  const [standardVolume, setStandardVolume] = useState("Todos");
  const [standardVisible, setStandardVisible] = useState(24);
  const [selectedStandard, setSelectedStandard] = useState(realBookStandards[0]);

  useEffect(() => {
    const suggestion = tracks[Math.floor(Math.random() * tracks.length)];
    if (suggestion) {
      setDailyTrack(suggestion);
      setSelected(suggestion);
    }
  }, []);

  useEffect(() => {
    const saved = window.localStorage.getItem("jamvault-favorites");
    if (saved) setFavorites(JSON.parse(saved));
  }, []);

  const filtered = useMemo(() => {
    const source = activeNav === "Minha coleção"
      ? tracks.filter((track) => favorites.includes(track.id))
      : tracks;
    return source.filter((track) => {
      const tempoMatch =
        tempo === "Todos" ||
        (tempo === "Lento" && track.bpm !== null && track.bpm < 85) ||
        (tempo === "Médio" && track.bpm !== null && track.bpm >= 85 && track.bpm < 125) ||
        (tempo === "Rápido" && track.bpm !== null && track.bpm >= 125);
      return (
        (style === "Todos" || track.style === style) &&
        (keyName === "Todas" || track.keyName === keyName) &&
        tempoMatch &&
        `${track.title} ${track.style}`.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [activeNav, favorites, keyName, search, style, tempo]);

  const filteredStandards = useMemo(() => {
    const query = standardSearch.trim().toLocaleLowerCase("pt-BR");
    return realBookStandards.filter((item) => {
      const firstLetter = item.standard.replace(/^[^A-Za-z]+/, "").charAt(0).toUpperCase();
      return (
        (!query || item.standard.toLocaleLowerCase("pt-BR").includes(query)) &&
        (standardLetter === "Todos" || firstLetter === standardLetter) &&
        (standardVolume === "Todos" || item.sources.some((source) => source.volume === standardVolume))
      );
    });
  }, [standardLetter, standardSearch, standardVolume]);

  function toggleFavorite(id: number) {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    window.localStorage.setItem("jamvault-favorites", JSON.stringify(next));
  }

  function resetFilters() {
    setStyle("Todos");
    setKeyName("Todas");
    setTempo("Todos");
    setSearch("");
    setVisible(12);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Jamvault, início">
          <span className="brand-mark"><i /><i /><i /><i /></span>
          <span>JAMVAULT</span>
        </a>
        <nav className={menuOpen ? "nav open" : "nav"} aria-label="Navegação principal">
          {navItems.map((item) => (
            <button
              key={item}
              className={activeNav === item ? "active" : ""}
              onClick={() => {
                setActiveNav(item);
                setMenuOpen(false);
              }}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <label className="search">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Buscar backing track"
              placeholder={activeNav === "Real Book" ? "Buscar standard..." : "Buscar uma vibe..."}
              value={activeNav === "Real Book" ? standardSearch : search}
              onChange={(event) => activeNav === "Real Book" ? setStandardSearch(event.target.value) : setSearch(event.target.value)}
            />
            <kbd>⌘ K</kbd>
          </label>
          <button className="avatar" aria-label="Perfil">LP</button>
          <button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Abrir menu">☰</button>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span /> SUA PRÓXIMA JAM COMEÇA AQUI</div>
          <h1>O som certo.<br /><em>Na hora certa.</em></h1>
          <p>
            Milhares de backing tracks selecionadas para você praticar,
            improvisar e evoluir — sem perder tempo procurando.
          </p>
          {activeNav === "Explorar" && (
            <section className="daily-track" aria-labelledby="daily-track-heading">
              <h2 id="daily-track-heading">✦ Backing track do dia</h2>
              <p className="daily-track-hint">Uma base surpresa a cada atualização. Pegue a guitarra e dê o play.</p>
              {dailyTrack ? (
                <>
                  <h3>{dailyTrack.title}</h3>
                  <p className="daily-track-meta">
                    {dailyTrack.style} · {dailyTrack.keyName === "Não informada" ? "Tom não informado" : `${dailyTrack.keyName}${dailyTrack.mode !== "Não informado" ? ` ${dailyTrack.mode}` : ""}`}
                    {dailyTrack.bpm !== null ? ` · ${dailyTrack.bpm} BPM` : ""} · {dailyTrack.duration}
                  </p>
                  <button type="button" onClick={() => {
                    setSelected(dailyTrack);
                    setPlayRequest((request) => request + 1);
                    document.getElementById("jam-player")?.scrollIntoView();
                  }}><span aria-hidden="true">▶</span> Começar a jam</button>
                </>
              ) : <p role="status">Escolhendo sua próxima jam…</p>}
            </section>
          )}
          <div className="hero-cta">
            <a href="#real-book" onClick={() => setActiveNav("Real Book")}>Estudar Real Book <span>↘</span></a>
            <div className="catalog-count"><strong>{tracks.length + realBookStandards.length}</strong><span>backing tracks<br />no acervo</span></div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="disc one"><span /></div>
          <div className="disc two"><span /></div>
          <div className="disc three"><span /></div>
          <div className="waveform">
            {Array.from({ length: 76 }, (_, i) => <i key={i} style={{ height: `${10 + ((i * 17) % 72)}px` }} />)}
          </div>
          <div className="now-playing">
            <span className="pulse" />
            <div><small>TOCANDO AGORA</small><strong>{activeNav === "Real Book" ? selectedStandard.standard : selected.title}</strong></div>
          </div>
        </div>
      </section>

      {activeNav !== "Real Book" && (
        <>
      <section className="player-section" id="jam-player" aria-label="Player de backing tracks">
        <div className="player-copy">
          <span className="section-number">01</span>
          <div>
            <small>PLAYER DE ESTUDO</small>
            <h2>{selected.title}</h2>
            <p>{selected.style} · {selected.keyName} {selected.mode !== "Não informado" ? selected.mode : ""} · {selected.bpm !== null ? `${selected.bpm} BPM` : "BPM não informado"} · {selected.level}<br />{selected.channel} · {selected.duration}</p>
          </div>
        </div>
        <div className="player-frame">
          <iframe
            key={`${selected.videoId}-${playRequest}`}
            src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?rel=0${playRequest > 0 ? "&autoplay=1" : ""}`}
            title={`Backing track: ${selected.title}`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
        <p className="source-note">Vídeo individual verificado no YouTube. Se o criador alterar a permissão de incorporação, use o link “Assistir no YouTube” dentro do player.</p>
      </section>
        </>
      )}

      {activeNav === "Real Book" && (
        <section className="realbook" id="real-book">
          <div className="realbook-intro">
            <div>
              <span className="section-number">RB</span>
              <small>ÁREA DE ESTUDOS · JAZZ STANDARDS</small>
              <h2>Escolha pelo<br /><em>nome do tema.</em></h2>
            </div>
            <p>
              Uma biblioteca inicial de 1.000 standards presentes nos seis volumes
              do Real Book, cada um ligado a uma backing track para improvisação.
            </p>
          </div>

          <div className="standard-player">
            <div className="standard-player-copy">
              <span className="standard-kicker">STANDARD SELECIONADO</span>
              <h3>{selectedStandard.standard}</h3>
              <p>
                {selectedStandard.sources.map((source) => `Vol. ${source.volume} · pág. ${source.page}`).join(" · ")}
                <br />{selectedStandard.channel} · {formatDuration(selectedStandard.duration)}
              </p>
            </div>
            <div className="standard-player-frame">
              <iframe
                key={selectedStandard.videoId}
                src={`https://www.youtube-nocookie.com/embed/${selectedStandard.videoId}?rel=0`}
                title={`Backing track de ${selectedStandard.standard}`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>

          <div className="standard-controls">
            <label className="standard-search">
              <span>BUSCAR PELO NOME DO STANDARD</span>
              <div><b>⌕</b><input value={standardSearch} onChange={(event) => { setStandardSearch(event.target.value); setStandardVisible(24); }} placeholder="Ex.: Autumn Leaves, Blue Bossa..." /></div>
            </label>
            <label>
              <span>VOLUME</span>
              <select value={standardVolume} onChange={(event) => { setStandardVolume(event.target.value); setStandardVisible(24); }}>
                <option>Todos</option>
                {["I", "II", "III", "IV", "V", "VI"].map((volume) => <option key={volume}>{volume}</option>)}
              </select>
            </label>
            <strong>{filteredStandards.length} standards</strong>
          </div>

          <div className="alphabet" aria-label="Filtrar por letra inicial">
            {alphabet.map((letter) => (
              <button
                key={letter}
                className={standardLetter === letter ? "active" : ""}
                onClick={() => { setStandardLetter(letter); setStandardVisible(24); }}
              >
                {letter === "Todos" ? "A–Z" : letter}
              </button>
            ))}
          </div>

          <div className="standard-list">
            {filteredStandards.slice(0, standardVisible).map((item, index) => (
              <button
                className={selectedStandard.videoId === item.videoId ? "standard-row active" : "standard-row"}
                key={item.videoId}
                onClick={() => { setSelectedStandard(item); document.getElementById("real-book")?.scrollIntoView(); }}
              >
                <span className="standard-index">{String(index + 1).padStart(3, "0")}</span>
                <span className="standard-name">{item.standard}</span>
                <span className="standard-source">{item.sources.map((source) => `VOL. ${source.volume} · P. ${source.page}`).join(" / ")}</span>
                <span className="standard-channel">{item.channel}</span>
                <span className="standard-play">▶</span>
              </button>
            ))}
          </div>

          {filteredStandards.length === 0 && (
            <div className="empty">
              <strong>Nenhum standard encontrado.</strong>
              <p>Tente outro nome, letra inicial ou volume.</p>
              <button onClick={() => { setStandardSearch(""); setStandardLetter("Todos"); setStandardVolume("Todos"); }}>Limpar busca</button>
            </div>
          )}

          {standardVisible < filteredStandards.length && (
            <button className="load-more realbook-more" onClick={() => setStandardVisible(standardVisible + 24)}>
              Ver mais standards <span>↓</span>
            </button>
          )}

          <p className="realbook-note">
            O Jamvault não distribui partituras: usa apenas nome e referência de índice
            para organizar vídeos incorporados do YouTube.
          </p>
        </section>
      )}

      {activeNav !== "Real Book" && (
      <section className="catalog" id="catalogo">
        <div className="catalog-head">
          <div>
            <span className="section-number">02</span>
            <small>ESCOLHA SEU CAMINHO</small>
            <h2>{activeNav === "Minha coleção" ? "Sua coleção." : activeNav === "Rotinas" ? "Rotinas de estudo." : "Encontre sua track."}</h2>
          </div>
          <p>
            Filtre por estilo, tonalidade e andamento.<br />
            Menos busca, mais guitarra.
          </p>
        </div>

        {activeNav === "Rotinas" && (
          <div className="routine-banner">
            <div><span>SEG</span><strong>Técnica</strong><small>20 min · lento</small></div>
            <div><span>QUA</span><strong>Fraseado</strong><small>30 min · médio</small></div>
            <div><span>SEX</span><strong>Improviso</strong><small>40 min · livre</small></div>
            <p>Três sessões. Uma semana mais musical.</p>
          </div>
        )}

        <div className="filters" aria-label="Filtros do catálogo">
          <label>
            <span>ESTILO</span>
            <select value={style} onChange={(event) => { setStyle(event.target.value); setVisible(12); }}>
              <option>Todos</option>
              {styleOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>TONALIDADE</span>
            <select value={keyName} onChange={(event) => { setKeyName(event.target.value); setVisible(12); }}>
              <option>Todas</option>
              {keyOptions.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>
            <span>ANDAMENTO</span>
            <select value={tempo} onChange={(event) => { setTempo(event.target.value); setVisible(12); }}>
              <option>Todos</option>
              <option>Lento</option>
              <option>Médio</option>
              <option>Rápido</option>
            </select>
          </label>
          <button className="clear" onClick={resetFilters}>Limpar filtros ↺</button>
          <span className="result-count">{filtered.length} tracks</span>
        </div>

        <div className="track-grid">
          {filtered.slice(0, visible).map((track) => (
            <article
              className={`track-card ${selected.id === track.id ? "selected" : ""}`}
              key={track.id}
              style={{ "--track": track.color } as React.CSSProperties}
            >
              <button className="cover" onClick={() => { setSelected(track); setPlayRequest(0); window.location.hash = "top"; }} aria-label={`Tocar ${track.title}`}>
                <span className="genre">{track.style}</span>
                <span className="cover-key">{track.keyName === "Não informada" ? "—" : track.keyName}<small>{track.mode}</small></span>
                <span className="play">▶</span>
                <span className="cover-lines" />
              </button>
              <div className="card-copy">
                <div>
                  <small>#{String(track.id).padStart(3, "0")} · {track.bpm !== null ? `${track.bpm} BPM` : "BPM N/I"} · {track.duration}</small>
                  <h3>{track.title}</h3>
                  <p>{track.channel} · {track.level}</p>
                </div>
                <button
                  className={favorites.includes(track.id) ? "favorite saved" : "favorite"}
                  onClick={() => toggleFavorite(track.id)}
                  aria-label={favorites.includes(track.id) ? "Remover dos favoritos" : "Salvar nos favoritos"}
                >
                  {favorites.includes(track.id) ? "♥" : "♡"}
                </button>
              </div>
            </article>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="empty">
            <strong>Nenhuma track por aqui.</strong>
            <p>Ajuste os filtros ou salve suas favoritas para vê-las nesta coleção.</p>
            <button onClick={resetFilters}>Ver todas as tracks</button>
          </div>
        )}

        {visible < filtered.length && (
          <button className="load-more" onClick={() => setVisible(visible + 12)}>
            Carregar mais tracks <span>↓</span>
          </button>
        )}
      </section>
      )}

      <section className="manifesto">
        <div className="marquee">
          <span>PLUG IN</span><i>✦</i><span>TURN UP</span><i>✦</i><span>PLAY LOUD</span><i>✦</i><span>REPEAT</span>
        </div>
        <div className="manifesto-copy">
          <div>
            <small>ATUALIZAÇÃO CONTÍNUA</small>
            <h2>Nunca pare<br />de descobrir.</h2>
          </div>
          <p>
            A cada sábado, uma nova busca por backing tracks de qualidade
            mantém o Jamvault vivo, relevante e cheio de novas possibilidades.
          </p>
          <div className="update-stamp"><span>PRÓXIMA CURADORIA</span><strong>SÁB · 05:00</strong><small>America/Fortaleza</small></div>
        </div>
      </section>

      <footer>
        <a className="brand" href="#top"><span className="brand-mark"><i /><i /><i /><i /></span><span>JAMVAULT</span></a>
        <p>Backing tracks para quem leva a prática a sério.</p>
        <div><span>{tracks.length + realBookStandards.length} VÍDEOS</span><span>1.000 STANDARDS</span><span>6 VOLUMES</span></div>
        <small>© 2026 JAMVAULT · Conteúdo reproduzido via YouTube</small>
      </footer>
    </main>
  );
}
