$(function() {
	App.init();
});

var App = {
	sectionTitles: {
		"inicio": "Início",
		"programacao": "Programação",
		"locutores": "Locutores",
		"oracao": "Pedido de Oração",
		"eventos": "Eventos",
		"quem-somos": "Quem Somos",
		"patrocinadores": "Patrocinadores",
		"contato": "Contato"
	},

	init: function() {
		this.side.nav();
		this.search.bar();
		this.quickLinks();
		this.fabShortcut();
		this.scheduleTabs();
		this.radioPlayer();
		this.prayerForm();
	},

	title: function(text) {
		return $(".header > .title").text(text);
	},

	navigateTo: function(sectionId, customTitle) {
		var target = sectionId ? sectionId.replace("#", "") : "inicio";
		if (!this.sectionTitles[target]) {
			target = "inicio";
		}

		$(".html").removeClass("visible");
		$(".html." + target).addClass("visible");

		$(".nav-left a").removeClass("active");
		$('.nav-left a[href="#' + target + '"]').addClass("active");

		this.title(customTitle || this.sectionTitles[target]);
		window.scrollTo(0, 0);
	},

	side: {
		nav: function() {
			this.toggle();
			this.navigation();
		},

		toggle: function() {
			$(".ion-ios-navicon").on("click keydown", function(e) {
				if (e.type === "keydown" && e.which !== 13 && e.which !== 32) {
					return;
				}
				e.preventDefault();
				$(".sidebar").toggleClass("active");
				$(".sidebar .sidebar-overlay")
					.removeClass("fadeOut animated")
					.addClass("fadeIn animated");
			});

			$(".sidebar .sidebar-overlay").on("click", function(e) {
				e.preventDefault();
				$(".sidebar").removeClass("active");
				$(this).removeClass("fadeIn").addClass("fadeOut");
			});
		},

		navigation: function() {
			$(".nav-left a").on("click", function(e) {
				e.preventDefault();
				var target = $(this).attr("href").replace("#", "");
				$(".sidebar").removeClass("active");
				App.navigateTo(target, $.trim($(this).text()));
			});
		}
	},

	quickLinks: function() {
		$(".js-go-section").on("click", function(e) {
			e.preventDefault();
			var target = $(this).attr("href").replace("#", "");
			var customTitle = $(this).data("title");
			App.navigateTo(target, customTitle);
		});
	},

	fabShortcut: function() {
		$(".fab-prayer").on("click", function(e) {
			e.preventDefault();
			$(".sidebar").removeClass("active");
			App.navigateTo("oracao", "Pedido de Oração");
		});
	},

	scheduleTabs: function() {
		$(".programacao .tabs-list .tab").on("click", function(e) {
			e.preventDefault();
			var panel = $(this).data("tab");
			$(".programacao .tabs-list .tab").removeClass("active");
			$(this).addClass("active");

			$(".programacao .schedule-panel").removeClass("active");
			$('.programacao .schedule-panel[data-panel="' + panel + '"]').addClass("active");
		});
	},

	radioPlayer: function() {
		var audio = document.getElementById("radio-stream");
		var $playBtn = $("#btn-play-radio");
		var $playIcon = $playBtn.find("span");
		var $status = $("#player-status");
		var $volumeSlider = $("#radio-volume");
		var $volumeLabel = $("#volume-label");
		var $muteBtn = $("#btn-mute-radio");
		var $muteIcon = $muteBtn.find("span");
		var isPlaying = false;
		var lastVolume = parseFloat($volumeSlider.val()) || 0.8;

		if (audio) {
			audio.volume = lastVolume;
		}

		function setPlayingUI(playing, message) {
			isPlaying = playing;
			$playBtn.toggleClass("playing", playing);
			$playIcon
				.toggleClass("ion-ios-play", !playing)
				.toggleClass("ion-ios-pause", playing);
			$playBtn.attr("aria-label", playing ? "Pausar rádio ao vivo" : "Ouvir rádio ao vivo");
			$status.text(message);
		}

		function updateVolumeUI(val) {
			var pct = Math.round(val * 100);
			$volumeLabel.text(pct + "%");
			$muteIcon
				.toggleClass("ion-ios-volume-high", val > 0)
				.toggleClass("ion-ios-volume-low", val === 0);
		}

		function togglePlay() {
			var streamUrl = audio ? $.trim($(audio).data("stream-url") || "") : "";

			if (isPlaying) {
				if (audio && streamUrl) {
					audio.pause();
				}
				setPlayingUI(false, "Transmissão pausada");
				return;
			}

			if (audio && streamUrl) {
				if (audio.src !== streamUrl) {
					audio.src = streamUrl;
				}
				setPlayingUI(true, "Conectando à transmissão ao vivo...");
				var playPromise = audio.play();
				if (playPromise && typeof playPromise.then === "function") {
					playPromise.then(function() {
						setPlayingUI(true, "Ao Vivo • Tocando agora na FM 91.3");
					}).catch(function() {
						setPlayingUI(false, "Não foi possível carregar o áudio agora.");
					});
				} else {
					setPlayingUI(true, "Ao Vivo • Tocando agora na FM 91.3");
				}
			} else {
				setPlayingUI(true, "Player pronto • Ao Vivo na FM 91.3");
			}
		}

		$playBtn.on("click", togglePlay);

		$(".js-listen-live").on("click", function() {
			if (!isPlaying) {
				togglePlay();
			}
			window.scrollTo({ top: 0, behavior: "smooth" });
		});

		$volumeSlider.on("input change", function() {
			var val = parseFloat($(this).val());
			if (val > 0) {
				lastVolume = val;
			}
			if (audio) {
				audio.volume = val;
				audio.muted = (val === 0);
			}
			updateVolumeUI(val);
		});

		$muteBtn.on("click", function() {
			var current = parseFloat($volumeSlider.val());
			var next = current > 0 ? 0 : (lastVolume > 0 ? lastVolume : 0.8);
			$volumeSlider.val(next);
			if (audio) {
				audio.volume = next;
				audio.muted = (next === 0);
			}
			updateVolumeUI(next);
		});
	},

	prayerForm: function() {
		var $form = $("#prayer-form");
		var $feedback = $("#prayer-feedback");
		var $feedbackText = $("#prayer-feedback-text");
		var $whatsappLink = $("#btn-prayer-whatsapp");

		$form.on("submit", function(e) {
			e.preventDefault();
			var name = $.trim($("#prayer-name").val());
			var city = $.trim($("#prayer-city").val());
			var message = $.trim($("#prayer-message").val());

			if (!name || !message) {
				return;
			}

			var summary = "Obrigado, " + name + "! Recebemos seu pedido de oração";
			if (city) {
				summary += " (" + city + ")";
			}
			summary += " e já estamos intercedendo por você.";
			$feedbackText.text(summary);

			var waText = "Olá, Rádio Efraim FM 91.3! Meu nome é " + name +
				(city ? " (" + city + ")" : "") +
				". Gostaria de pedir oração por: " + message;
			$whatsappLink.attr("href", "https://wa.me/5585992602351?text=" + encodeURIComponent(waText));

			$form.prop("hidden", true);
			$feedback.prop("hidden", false);
		});

		$("#btn-new-prayer").on("click", function() {
			$form[0].reset();
			$feedback.prop("hidden", true);
			$form.prop("hidden", false);
			$("#prayer-name").focus();
		});
	},

	search: {
		bar: function() {
			$(".header .ion-ios-search").on("click keydown", function(e) {
				if (e.type === "keydown" && e.which !== 13 && e.which !== 32) {
					return;
				}
				var $input = $(".header .search input");
				var val = $.trim($input.val());
				if (val !== "") {
					App.search.html(val);
					return false;
				}
				$input.toggleClass("search-visible");
				if ($input.hasClass("search-visible")) {
					$input.focus();
				}
			});

			$(".search form").on("submit", function(e) {
				e.preventDefault();
				var val = $.trim($(".header .search input").val());
				if (val !== "") {
					App.search.html(val);
				}
			});
		},

		html: function(query) {
			var normalized = query.toLowerCase();
			var $results = $("#search-results-list");
			$results.empty();

			$(".search input").removeClass("search-visible").val("");
			$(".html").removeClass("visible");
			$(".html.search").addClass("visible");
			$(".html.search .key").text(query);
			App.title("Busca");

			var matches = 0;
			$("main.content > section.html:not(.search)").each(function() {
				var $section = $(this);
				var text = $section.text().toLowerCase();
				if (text.indexOf(normalized) !== -1) {
					matches++;
					var classes = ($section.attr("class") || "").split(/\s+/);
					var sectionId = "inicio";
					for (var i = 0; i < classes.length; i++) {
						if (App.sectionTitles[classes[i]]) {
							sectionId = classes[i];
							break;
						}
					}
					var title = App.sectionTitles[sectionId];
					var $item = $('<a href="#' + sectionId + '" class="search-result-item"></a>');
					$item.append($("<strong></strong>").text(title));
					$item.append($("<span></span>").text("Ir para a seção " + title));
					$item.on("click", function(e) {
						e.preventDefault();
						App.navigateTo(sectionId, title);
					});
					$results.append($item);
				}
			});

			if (matches === 0) {
				$results.append(
					$('<p class="search-empty"></p>').text(
						'Nenhum conteúdo encontrado para "' + query + '". Tente termos como culto, oração, rádio ou Messejana.'
					)
				);
			}

			window.scrollTo(0, 0);
		}
	}
};
