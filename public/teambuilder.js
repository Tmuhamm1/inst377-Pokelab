let statsChart;
let typeChart;
const team = [];

async function searchPokemon() {
  const pokemonName = document
    .getElementById("pokemonName")
    .value.trim()
    .toLowerCase();

  try {
    await fetch(`/api/pokemon/${encodeURIComponent(pokemonName)}`)
      .then((result) => {
        if (!result.ok) {
          throw new Error("Pokemon not found");
        }

        return result.json();
      })
      .then(async (resultJson) => {
        console.log("Pokemon Data", resultJson);
        displayPokemon(resultJson);
        displayStats(resultJson);
        await displaySpecies(resultJson.species.name);
      });
  } catch (error) {
    Swal.fire({
      title: "Pokemon Not Found",
      text: "Please check the Pokemon name and try again.",
      icon: "error",
      background: "#1e293b",
      color: "#f8fafc",
    });
  }
}

function displayPokemon(pokemon) {
  const pokemonInfo = document.getElementById("pokemonInfo");
  pokemonInfo.innerHTML = "";

  const pokemonImage = document.createElement("img");
  pokemonImage.setAttribute(
    "src",
    pokemon.sprites.other["official-artwork"].front_default ||
      pokemon.sprites.front_default ||
      "",
  );
  pokemonImage.setAttribute("alt", pokemon.name);

  const pokemonName = document.createElement("h3");
  pokemonName.textContent = pokemon.name;

  const pokemonTypes = document.createElement("p");
  pokemonTypes.textContent = "Types: ";

  pokemon.types.forEach((type, index) => {
    if (index > 0) {
      pokemonTypes.textContent += ", ";
    }

    pokemonTypes.textContent += type.type.name;
  });

  const pokemonAbilities = document.createElement("p");
  pokemonAbilities.textContent = "Abilities: ";

  pokemon.abilities.forEach((ability, index) => {
    if (index > 0) {
      pokemonAbilities.textContent += ", ";
    }

    pokemonAbilities.textContent += ability.ability.name;
  });

  pokemonInfo.appendChild(pokemonImage);
  pokemonInfo.appendChild(pokemonName);
  pokemonInfo.appendChild(pokemonTypes);
  pokemonInfo.appendChild(pokemonAbilities);

  const addButton = document.createElement("button");
  addButton.textContent = "Add to Team";
  addButton.onclick = () => addPokemon(pokemon);

  pokemonInfo.appendChild(addButton);
}

function displayStats(pokemon) {
  const statNames = [
    "HP",
    "Attack",
    "Defense",
    "Sp. Attack",
    "Sp. Defense",
    "Speed",
  ];
  const statValues = [];

  pokemon.stats.forEach((stat) => {
    statValues.push(stat.base_stat);
  });

  if (statsChart) {
    statsChart.destroy();
  }

  statsChart = new Chart(document.getElementById("statsChart"), {
    type: "bar",
    data: {
      labels: statNames,
      datasets: [
        {
          label: "Base Statistics",
          data: statValues,
          backgroundColor: "#38bdf8",
          borderRadius: 5,
        },
      ],
    },
    options: {
      indexAxis: "y",
      responsive: true,
      devicePixelRatio: 2,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          suggestedMax: 150,
          ticks: {
            color: "#94a3b8",
            font: {
              size: 14,
            },
          },
          grid: {
            color: "#334155",
          },
        },
        y: {
          ticks: {
            color: "#f8fafc",
            font: {
              size: 14,
              weight: "bold",
            },
          },
          grid: {
            display: false,
          },
        },
      },
    },
  });
}

async function displaySpecies(name) {
  try {
    await fetch(`/api/species/${encodeURIComponent(name)}`)
      .then((result) => {
        if (!result.ok) {
          throw new Error("Species not found");
        }

        return result.json();
      })
      .then((resultJson) => {
        console.log("Species Data", resultJson);

        const pokemonDescription = document.createElement("p");
        pokemonDescription.setAttribute("class", "pokemon-description");

        const description = resultJson.flavor_text_entries.find(
          (entry) => entry.language.name === "en",
        );

        if (description) {
          pokemonDescription.textContent = description.flavor_text.replace(
            /\s+/g,
            " ",
          );
        } else {
          pokemonDescription.textContent = "No description available.";
        }

        document.getElementById("pokemonInfo").appendChild(pokemonDescription);
      });
  } catch (error) {
    console.log(`Error: ${error}`);
  }
}

function addPokemon(pokemon) {
  if (team.length >= 6) {
    Swal.fire({
      title: "Team Full",
      text: "You can only have six Pokemon on your team.",
      icon: "warning",
      background: "#1e293b",
      color: "#f8fafc",
    });
    return;
  }

  team.push(pokemon);
  displayTeam();
  analyzeTeam();
}

function displayTeam() {
  const teamSlots = document.getElementById("teamSlots");
  teamSlots.innerHTML = "";

  for (let i = 0; i < 6; i++) {
    const slot = document.createElement("div");
    slot.setAttribute("class", "team-slot");

    if (team[i]) {
      const pokemon = team[i];

      const pokemonImage = document.createElement("img");
      pokemonImage.setAttribute(
        "src",
        pokemon.sprites.front_default ||
          pokemon.sprites.other["official-artwork"].front_default ||
          "",
      );
      pokemonImage.setAttribute("alt", pokemon.name);

      const pokemonName = document.createElement("h3");
      pokemonName.textContent = pokemon.name;

      const removeButton = document.createElement("button");
      removeButton.textContent = "Remove";
      removeButton.onclick = () => removePokemon(i);

      slot.appendChild(pokemonImage);
      slot.appendChild(pokemonName);
      slot.appendChild(removeButton);
    } else {
      slot.textContent = `Slot ${i + 1}`;
    }

    teamSlots.appendChild(slot);
  }

  document.getElementById("teamCount").textContent =
    `${team.length} / 6 Pokémon`;
}

function removePokemon(index) {
  team.splice(index, 1);
  displayTeam();
  analyzeTeam();
}

async function analyzeTeam() {
  const weaknesses = {};
  const resistances = {};
  const immunities = {};

  try {
    for (const pokemon of team) {
      const damage = {};

      for (const type of pokemon.types) {
        await fetch(`/api/type/${type.type.name}`)
          .then((result) => {
            if (!result.ok) {
              throw new Error("Type not found");
            }

            return result.json();
          })
          .then((resultJson) => {
            const relations = resultJson.damage_relations;

            relations.double_damage_from.forEach((relation) => {
              damage[relation.name] = (damage[relation.name] ?? 1) * 2;
            });

            relations.half_damage_from.forEach((relation) => {
              damage[relation.name] = (damage[relation.name] ?? 1) * 0.5;
            });

            relations.no_damage_from.forEach((relation) => {
              damage[relation.name] = 0;
            });
          });
      }

      for (const type in damage) {
        if (damage[type] === 0) {
          immunities[type] = (immunities[type] || 0) + 1;
        } else if (damage[type] > 1) {
          weaknesses[type] = (weaknesses[type] || 0) + 1;
        } else if (damage[type] < 1) {
          resistances[type] = (resistances[type] || 0) + 1;
        }
      }
    }

    console.log("Weaknesses", weaknesses);
    console.log("Resistances", resistances);
    console.log("Immunities", immunities);
    displayTypeChart(weaknesses, resistances, immunities);
  } catch (error) {
    console.log(`Error: ${error}`);
  }
}

function displayTypeChart(weaknesses, resistances, immunities) {
  const attackTypes = [
    "normal",
    "fire",
    "water",
    "electric",
    "grass",
    "ice",
    "fighting",
    "poison",
    "ground",
    "flying",
    "psychic",
    "bug",
    "rock",
    "ghost",
    "dragon",
    "dark",
    "steel",
    "fairy",
  ];

  const weakValues = [];
  const resistValues = [];
  const immuneValues = [];

  attackTypes.forEach((type) => {
    weakValues.push(weaknesses[type] || 0);
    resistValues.push(resistances[type] || 0);
    immuneValues.push(immunities[type] || 0);
  });

  if (typeChart) {
    typeChart.destroy();
  }

  const teamAnalysis = document.getElementById("teamAnalysis");

  if (team.length === 0) {
    teamAnalysis.textContent = "Add Pokémon to your team to begin analysis.";
    return;
  }

  teamAnalysis.textContent = "Number of Pokémon affected by each attack type.";

  typeChart = new Chart(document.getElementById("typeChart"), {
    type: "bar",
    data: {
      labels: attackTypes,
      datasets: [
        {
          label: "Weaknesses",
          data: weakValues,
          backgroundColor: "#ef4444",
        },
        {
          label: "Resistances",
          data: resistValues,
          backgroundColor: "#22c55e",
        },
        {
          label: "Immunities",
          data: immuneValues,
          backgroundColor: "#38bdf8",
        },
      ],
    },
    options: {
      responsive: true,
      devicePixelRatio: 2,
      plugins: {
        legend: {
          labels: {
            color: "#f8fafc",
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: "#f8fafc",
          },
          grid: {
            display: false,
          },
        },
        y: {
          beginAtZero: true,
          max: 6,
          ticks: {
            color: "#94a3b8",
            stepSize: 1,
          },
          grid: {
            color: "#334155",
          },
        },
      },
    },
  });
}

async function saveTeam() {
  const teamName = document.getElementById("teamName").value.trim();

  if (team.length === 0) {
    Swal.fire({
      title: "Empty Team",
      text: "Add Pokemon before saving your team.",
      icon: "warning",
      background: "#1e293b",
      color: "#f8fafc",
    });
    return;
  }

  const pokemonNames = [];

  team.forEach((pokemon) => {
    pokemonNames.push(pokemon.name);
  });

  try {
    await fetch("/api/teams", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        team_name: teamName,
        pokemon: pokemonNames,
      }),
    })
      .then((result) => {
        if (!result.ok) {
          throw new Error("Unable to save team");
        }

        return result.json();
      })
      .then((resultJson) => {
        console.log("Saved Team", resultJson);

        Swal.fire({
          title: "Team Saved",
          text: "Your team has been saved successfully.",
          icon: "success",
          background: "#1e293b",
          color: "#f8fafc",
        });

        document.getElementById("teamName").value = "";
        loadSavedTeams();
      });
  } catch (error) {
    Swal.fire({
      title: "Error",
      text: "Unable to save your team.",
      icon: "error",
      background: "#1e293b",
      color: "#f8fafc",
    });
  }
}

async function loadSavedTeams() {
  try {
    await fetch("/api/teams")
      .then((result) => result.json())
      .then((resultJson) => {
        const savedTeams = document.getElementById("savedTeams");
        savedTeams.innerHTML = "";

        resultJson.forEach((savedTeam) => {
          const teamCard = document.createElement("div");
          teamCard.setAttribute("class", "saved-team");

          const teamInfo = document.createElement("div");

          const teamName = document.createElement("h3");
          teamName.textContent = savedTeam.team_name;

          const pokemonNames = document.createElement("p");
          pokemonNames.textContent = savedTeam.pokemon.join(", ");

          teamInfo.appendChild(teamName);
          teamInfo.appendChild(pokemonNames);

          teamCard.appendChild(teamInfo);
          const loadButton = document.createElement("button");
          loadButton.textContent = "Load Team";
          loadButton.onclick = () => loadTeam(savedTeam);

          teamCard.appendChild(loadButton);
          savedTeams.appendChild(teamCard);
        });
      });
  } catch (error) {
    console.log(error);
  }
}
window.onload = loadSavedTeams;

async function loadTeam(savedTeam) {
  const loadedPokemon = [];

  try {
    for (const name of savedTeam.pokemon) {
      await fetch(`/api/pokemon/${name}`)
        .then((result) => {
          if (!result.ok) {
            throw new Error("Unable to load Pokemon");
          }

          return result.json();
        })
        .then((resultJson) => {
          loadedPokemon.push(resultJson);
        });
    }

    team.length = 0;

    loadedPokemon.forEach((pokemon) => {
      team.push(pokemon);
    });

    displayTeam();
    analyzeTeam();
  } catch (error) {
    console.log(error);
  }
}
