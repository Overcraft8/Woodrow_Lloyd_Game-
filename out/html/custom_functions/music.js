// This was done by ai

(function() {

            // Playlist
            const tracks = [
                {
                    title: "CCF Song",
                    src: "music/ccf_song.m4a"
                },
                {
                    title: "Coaxing The Piano - Willie Eckstine",
                    src: "music/CoaxingthePiano.mp3"
                },
            ];

            const audio = new Audio();
            audio.preload = "metadata";

            let currentTrack = 0;

            const title = document.getElementById("music-player-title");
            const playButton = document.getElementById("music-play");

            // Load a song
            function loadTrack(index, autoplay) {
                currentTrack = (index + tracks.length) % tracks.length;

                audio.src = tracks[currentTrack].src;
                title.textContent = tracks[currentTrack].title;

                if (autoplay) {
                    audio.play().catch(function(error) {
                        console.warn("Music playback failed:", error);
                    });
                }
            }

            // Play / pause
            function togglePlay() {
                if (!audio.src) {
                    loadTrack(currentTrack, false);
                }

                if (audio.paused) {
                    audio.play().catch(function(error) {
                        console.warn("Music playback failed:", error);
                    });
                } else {
                    audio.pause();
                }
            }

            // Previous song
            function previousTrack() {
                loadTrack(currentTrack - 1, true);
            }

            // Next song
            function nextTrack() {
                loadTrack(currentTrack + 1, true);
            }

            // Stop music completely
            function stopMusic() {
                audio.pause();
                audio.currentTime = 0;
            }

            // Update play button
            audio.addEventListener("play", function() {
                playButton.textContent = "⏸";
            });

            audio.addEventListener("pause", function() {
                playButton.textContent = "▶";
            });

            // Automatically play the next song
            audio.addEventListener("ended", nextTrack);

            // Button events
            document.getElementById("music-prev")
                .addEventListener("click", previousTrack);

            document.getElementById("music-next")
                .addEventListener("click", nextTrack);

            document.getElementById("music-play")
                .addEventListener("click", togglePlay);

            document.getElementById("music-stop")
                .addEventListener("click", stopMusic);

            // Display first song without autoplay
            loadTrack(0, false);

        })();