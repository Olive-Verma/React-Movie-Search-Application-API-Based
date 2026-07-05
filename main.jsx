import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import axios from 'axios';

// Get your free API key from: http://www.omdbapi.com/apikey.aspx
const API_KEY = 'your_omdb_api_key_here';
const BASE_URL = 'https://www.omdbapi.com/';

// Main App Component
const App = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [selectedMovie, setSelectedMovie] = useState(null);

    // Search movies function
    const searchMovies = async (query) => {
        if (!query.trim()) {
            setMovies([]);
            return;
        }

        setLoading(true);
        setError(null);
        
        try {
            const response = await axios.get(`${BASE_URL}?apikey=${API_KEY}&s=${query}`);
            
            if (response.data.Response === 'True') {
                setMovies(response.data.Search);
            } else {
                setError(response.data.Error || 'No movies found');
                setMovies([]);
            }
        } catch (err) {
            setError('Failed to fetch movies. Please try again.');
            setMovies([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch movie details when clicked
    const fetchMovieDetails = async (imdbID) => {
        try {
            const response = await axios.get(`${BASE_URL}?apikey=${API_KEY}&i=${imdbID}`);
            if (response.data.Response === 'True') {
                setSelectedMovie(response.data);
            }
        } catch (err) {
            console.error('Error fetching movie details:', err);
        }
    };

    // Debounced search - useEffect for real-time results
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (searchTerm) {
                searchMovies(searchTerm);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm]);

    const handleSearch = (e) => {
        e.preventDefault();
        searchMovies(searchTerm);
    };

    return (
        <div className="app">
            <header className="header">
                <h1>
                    <span className="header-icon">🎬</span>
                    Movie Search
                </h1>
                <p className="subtitle">Find your favorite movies instantly</p>
            </header>

            <div className="search-container">
                <form onSubmit={handleSearch} className="search-form">
                    <div className="search-input-wrapper">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search for movies..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="search-input"
                            autoFocus
                        />
                    </div>
                    <button type="submit" className="search-button">Search</button>
                </form>
            </div>

            {loading && (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Loading movies...</p>
                </div>
            )}

            {error && (
                <div className="error-container">
                    <p className="error-message">{error}</p>
                </div>
            )}

            <div className="movies-grid">
                {movies.map((movie) => (
                    <div 
                        key={movie.imdbID} 
                        className="movie-card"
                        onClick={() => fetchMovieDetails(movie.imdbID)}
                    >
                        {movie.Poster !== 'N/A' ? (
                            <img src={movie.Poster} alt={movie.Title} className="movie-poster" />
                        ) : (
                            <div className="no-poster">No Poster</div>
                        )}
                        <div className="movie-info">
                            <h3>{movie.Title}</h3>
                            <div className="movie-meta">
                                <span className="year">
                                    📅 {movie.Year}
                                </span>
                                <span className="type">{movie.Type}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {movies.length === 0 && !loading && !error && searchTerm && (
                <div className="no-results">
                    <p>No movies found for "{searchTerm}"</p>
                </div>
            )}

            {!searchTerm && !loading && movies.length === 0 && (
                <div className="welcome-message">
                    <span className="welcome-icon">🎬</span>
                    <h2>Welcome to Movie Search</h2>
                    <p>Start typing to search for movies!</p>
                </div>
            )}

            {/* Movie Details Modal */}
            {selectedMovie && (
                <div className="modal-overlay" onClick={() => setSelectedMovie(null)}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setSelectedMovie(null)}>×</button>
                        <div className="modal-body">
                            {selectedMovie.Poster !== 'N/A' ? (
                                <img src={selectedMovie.Poster} alt={selectedMovie.Title} className="modal-poster" />
                            ) : (
                                <div className="no-poster large">No Poster</div>
                            )}
                            <div className="modal-details">
                                <h2>{selectedMovie.Title}</h2>
                                <p className="modal-year">
                                    📅 {selectedMovie.Year}
                                </p>
                                <p className="modal-plot">{selectedMovie.Plot || 'No plot available'}</p>
                                {selectedMovie.imdbRating && (
                                    <p className="modal-rating">
                                        ⭐ {selectedMovie.imdbRating}/10
                                    </p>
                                )}
                                <p className="modal-actors"><strong>Actors:</strong> {selectedMovie.Actors || 'N/A'}</p>
                                <p className="modal-director"><strong>Director:</strong> {selectedMovie.Director || 'N/A'}</p>
                                <p className="modal-genre"><strong>Genre:</strong> {selectedMovie.Genre || 'N/A'}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Render App
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

export default App;