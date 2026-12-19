import { useState, useEffect, useCallback, useRef } from "react";
import { getExpansions } from "../services/api";
import { Input } from "./common";
import { useLocalStorage } from "../hooks/useLocalStorage";
import type { Expansion } from "../types";
import "./ExpansionBrowser.css";

interface ExpansionBrowserProps {
  onSelectExpansion?: (expansion: Expansion) => void;
}

const CARDS_PER_PAGE = 20;

export function ExpansionBrowser({ onSelectExpansion }: ExpansionBrowserProps) {
  const [expansions, setExpansions] = useState<Expansion[]>([]);
  const [filtered, setFiltered] = useState<Expansion[]>([]);
  const [displayedCards, setDisplayedCards] = useState<Expansion[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favorites, setFavorites] = useLocalStorage<string[]>(
    "expansion-favorites",
    [],
  );
  const observerTarget = useRef<HTMLDivElement>(null);

  const loadExpansions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await getExpansions({ limit: 114 });
      setExpansions(response.results || []);
      setError(null);
    } catch (err) {
      setError(
        `Failed to load expansions: ${err instanceof Error ? err.message : "Unknown error"}`,
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const filterExpansions = useCallback(() => {
    let result = expansions;

    if (searchQuery.trim()) {
      result = result.filter(
        (e) =>
          e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.description?.toLowerCase().includes(searchQuery.toLowerCase()),
      );
    }

    if (selectedGenre !== "all") {
      result = result.filter((e) => e.genres?.includes(selectedGenre));
    }

    setFiltered(result);
    setDisplayedCards(result.slice(0, CARDS_PER_PAGE));
  }, [expansions, searchQuery, selectedGenre]);

  const loadMore = useCallback(() => {
    if (isLoadingMore || displayedCards.length >= filtered.length) return;

    setIsLoadingMore(true);
    setTimeout(() => {
      const newCount = displayedCards.length + CARDS_PER_PAGE;
      setDisplayedCards(filtered.slice(0, newCount));
      setIsLoadingMore(false);
    }, 300);
  }, [displayedCards.length, filtered, isLoadingMore]);

  useEffect(() => {
    loadExpansions();
  }, [loadExpansions]);

  useEffect(() => {
    filterExpansions();
  }, [filterExpansions]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoadingMore) {
          loadMore();
        }
      },
      { threshold: 0.1 },
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [loadMore, isLoadingMore]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((fid) => fid !== id) : [...prev, id],
    );
  };

  const isFavorite = (id: string) => favorites.includes(id);

  const genres = Array.from(
    new Set(expansions.flatMap((e) => e.genres || [])),
  ).sort();

  return (
    <div
      className="browser"
      style={{ backgroundColor: "#1a1a1a", color: "#fff" }}
    >
      <div
        style={{
          padding: "10px",
          backgroundColor: "#333",
          marginBottom: "20px",
        }}
      >
        <div>🔍 DEBUG INFO:</div>
        <div>Expansions loaded: {expansions.length}</div>
        <div>Filtered: {filtered.length}</div>
        <div>Displayed: {displayedCards.length}</div>
        <div>Loading: {isLoading ? "YES" : "NO"}</div>
        <div>Error: {error || "none"}</div>
      </div>

      <div className="browser-header">
        <h2>🎵 Expansion Library (114+)</h2>
        <p>Browse and explore Maschine expansions</p>
      </div>

      {error && (
        <div className="browser-error">
          <span>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      <div className="browser-controls">
        <Input
          placeholder="Search expansions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="genre-filter">
          <button
            className={`genre-btn ${selectedGenre === "all" ? "active" : ""}`}
            onClick={() => setSelectedGenre("all")}
          >
            All ({expansions.length})
          </button>
          {genres.map((genre) => (
            <button
              key={genre}
              className={`genre-btn ${selectedGenre === genre ? "active" : ""}`}
              onClick={() => setSelectedGenre(genre)}
            >
              {genre} (
              {expansions.filter((e) => e.genres?.includes(genre)).length})
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="browser-loading">
          <span className="spinner">⏳</span>
          <p>Loading expansions...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="browser-empty">
          <p>No expansions found</p>
        </div>
      ) : (
        <>
          <div className="browser-count">
            Showing {displayedCards.length} of {filtered.length} expansions
          </div>
          <div
            className="expansions-grid"
            style={{
              backgroundColor: "#2a2a2a",
              padding: "10px",
              border: "2px solid #EC3013",
            }}
          >
            {displayedCards.length === 0 ? (
              <div
                style={{ gridColumn: "1 / -1", padding: "20px", color: "#fff" }}
              >
                No cards to display. DisplayedCards: {displayedCards.length}
              </div>
            ) : (
              displayedCards.map((expansion) => (
                <div
                  key={expansion.id}
                  className="expansion-card"
                  onClick={() => onSelectExpansion?.(expansion)}
                  style={{
                    backgroundColor: "#3a3a3a",
                    border: "2px solid #666",
                    cursor: onSelectExpansion ? "pointer" : "default",
                  }}
                >
                  <div className="expansion-image">
                    {expansion.image_url ? (
                      <img src={expansion.image_url} alt={expansion.name} />
                    ) : (
                      <div className="image-placeholder">🎛️</div>
                    )}
                    <button
                      className={`favorite-btn ${isFavorite(expansion.id) ? "favorited" : ""}`}
                      onClick={() => toggleFavorite(expansion.id)}
                      aria-label="Toggle favorite"
                    >
                      ♥
                    </button>
                  </div>
                  <div className="expansion-info">
                    <h3>{expansion.name}</h3>
                    <p className="description">{expansion.description}</p>
                    <div className="meta">
                      <span className="meta-item">
                        📦 {expansion.size_gb} GB
                      </span>
                      <span className="meta-item">
                        🔊 {expansion.sound_count}
                      </span>
                      {expansion.demo_count > 0 && (
                        <span className="meta-item">
                          🎧 {expansion.demo_count}
                        </span>
                      )}
                    </div>
                    <div className="genres">
                      {expansion.genres?.map((g) => (
                        <span key={g} className="genre-tag">
                          {g}
                        </span>
                      ))}
                    </div>
                    <div className="status">
                      <span
                        className={`status-badge status-${expansion.status}`}
                      >
                        {expansion.status === "installed"
                          ? "✅ Installed"
                          : expansion.status === "owned"
                            ? "📦 Owned"
                            : "🛒 Available"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {displayedCards.length < filtered.length && (
            <div className="browser-load-indicator">
              {isLoadingMore ? (
                <>
                  <span className="spinner">⏳</span>
                  <p>Loading more expansions...</p>
                </>
              ) : (
                <p>Scroll for more expansions</p>
              )}
              <div ref={observerTarget} style={{ height: "1px" }} />
            </div>
          )}
        </>
      )}
    </div>
  );
}
