/**
 * Demo tohumu: "Национальный чемпионат 2027". Üç farklı format/scheduling
 * yapısını uçtan uca gösterir:
 *  - Мужчины: lig (çift devre round-robin) — kısmi sonuçlar.
 *  - Женщины: 2 grup → playoff (çapraz) + 3./5./7. lik maçları — tam akış.
 *  - Юноши U18: tek eleme (seribaşı + 3.lük) — çeyrek final sonuçları.
 * Sadece localStorage boşken bir kez çalışır (db.ts).
 */

import type {
  AgeCategory,
  Category,
  Court,
  Match,
  RosterMember,
  Team,
  Tournament,
} from "../types";
import type { Localized } from "@/shared/types/lang";
import type { DbRoot } from "./db";
import {
  generateRoundRobin,
  generateSingleElim,
  generateGroupMatches,
  buildPlayoffDrafts,
  materializeDraftMatches,
} from "../utils/fixtures";
import { resolveAdvancements } from "../utils/result";
import { computeStandings } from "../utils/standings";

const L = (tk: string, ru: string, en: string): Localized => ({ tk, ru, en });

/** Grup maçlarından grup-bazlı sıralı takım id listeleri (playoff tohumu). */
function groupOrder(groupMatches: Match[]): number[][] {
  const byGroup = new Map<string, Match[]>();
  for (const m of groupMatches) {
    const g = m.stage_name ?? "-";
    if (!byGroup.has(g)) byGroup.set(g, []);
    byGroup.get(g)!.push(m);
  }
  return [...byGroup.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([, ms]) => {
      const teamIds = [
        ...new Set(
          ms
            .flatMap((m) => [m.home_team_id, m.away_team_id])
            .filter((x): x is number => x != null),
        ),
      ];
      return computeStandings(ms, teamIds).map((s) => s.team_id);
    });
}

export function buildSeed(): DbRoot {
  let seq = 0;
  const id = (): number => ++seq;

  /* ---------------------------------------------------------- Age categories */
  const ageCategories: AgeCategory[] = [
    { id: id(), label: L("U18", "U18", "U18"), kind: "under" },
    { id: id(), label: L("U16", "U16", "U16"), kind: "under" },
    { id: id(), label: L("U14", "U14", "U14"), kind: "under" },
    { id: id(), label: L("U12", "U12", "U12"), kind: "under" },
    { id: id(), label: L("U10", "U10", "U10"), kind: "under" },
    {
      id: id(),
      label: L("2010-2012", "2010-2012", "2010-2012"),
      kind: "birth_range",
      birth_year_from: 2010,
      birth_year_to: 2012,
    },
    {
      id: id(),
      label: L("Erkin ýaş", "Свободный возраст", "Open age"),
      kind: "open",
    },
  ];
  const ageU18 = ageCategories[0].id;
  const ageOpen = ageCategories[6].id;

  /* ---------------------------------------------------------- Tournament */
  const tournament: Tournament = {
    id: id(),
    name: L(
      "Türkmenistanyň milli çempionaty 2027",
      "Национальный чемпионат 2027",
      "National Championship 2027",
    ),
    description: L(
      "Ýurt boýunça milli basketbol çempionaty.",
      "Национальный чемпионат Туркменистана по баскетболу.",
      "Nationwide basketball championship of Turkmenistan.",
    ),
    image_path: null,
    season: "2027",
    start_date: "2027-02-01",
    end_date: "2027-03-15",
    city: L("Aşgabat", "Ашхабад", "Ashgabat"),
    gym: L("Merkezi arena", "Центральная арена", "Central Arena"),
    game_type: "5x5",
    status: "active",
  };
  const tId = tournament.id;

  /* ---------------------------------------------------------- Courts */
  const courts: Court[] = [
    {
      id: id(),
      tournament_id: tId,
      name: L("1-nji meýdança", "Площадка 1", "Court 1"),
      city: L("Aşgabat", "Ашхабад", "Ashgabat"),
      gym: L("Merkezi arena", "Центральная арена", "Central Arena"),
      description: L("", "Главная площадка", ""),
      status: "active",
    },
    {
      id: id(),
      tournament_id: tId,
      name: L("2-nji meýdança", "Площадка 2", "Court 2"),
      city: L("Aşgabat", "Ашхабад", "Ashgabat"),
      gym: L("Merkezi arena", "Центральная арена", "Central Arena"),
      description: L("", "Тренировочная площадка", ""),
      status: "active",
    },
  ];
  const courtIds = courts.map((c) => c.id);

  /* ---------------------------------------------------------- Categories */
  const menCat: Category = {
    id: id(),
    tournament_id: tId,
    name: L("Erkekler", "Мужчины", "Men"),
    gender: "male",
    age_category_id: ageOpen,
    format: "league",
    format_config: { legs: 2 },
    order: 0,
  };
  const womenCat: Category = {
    id: id(),
    tournament_id: tId,
    name: L("Aýallar", "Женщины", "Women"),
    gender: "female",
    age_category_id: ageOpen,
    format: "group_playoff",
    format_config: {
      groups: 2,
      legs: 1,
      qualifiers_per_group: 2,
      third_place: true,
      placement: true,
    },
    order: 1,
  };
  const u18Cat: Category = {
    id: id(),
    tournament_id: tId,
    name: L("Ýetginjekler U18", "Юноши U18", "U18 Boys"),
    gender: "male",
    age_category_id: ageU18,
    format: "single_elim",
    format_config: { seeded: true, third_place: true },
    order: 2,
  };
  const categories = [menCat, womenCat, u18Cat];

  /* ---------------------------------------------------------- Teams */
  const roster = (
    names: string[],
    role: RosterMember["role"],
  ): RosterMember[] =>
    names.map((name) => ({ id: id(), person_id: null, name, role }));

  const team = (
    name: Localized,
    categoryId: number,
    players: string[],
    coach: string,
  ): Team => ({
    id: id(),
    tournament_id: tId,
    category_id: categoryId,
    name,
    players: roster(players, "player"),
    coaches: roster([coach], "coach"),
  });

  const menTeams = [
    team(
      L("Aşgabat Tigers", "Ашхабад Тайгерс", "Ashgabat Tigers"),
      menCat.id,
      ["А. Союнов", "М. Аннаев"],
      "Б. Оразов",
    ),
    team(
      L("Balkan Wolves", "Балкан Вулвз", "Balkan Wolves"),
      menCat.id,
      ["К. Гелдиев"],
      "Н. Ходжаев",
    ),
    team(
      L("Mary Eagles", "Мары Иглз", "Mary Eagles"),
      menCat.id,
      ["Р. Бердиев"],
      "Ы. Сапаров",
    ),
    team(
      L("Daşoguz Falcons", "Дашогуз Фалконс", "Dashoguz Falcons"),
      menCat.id,
      ["Г. Мухаммедов"],
      "А. Дурдыев",
    ),
    team(
      L("Lebap Lions", "Лебап Лайонс", "Lebap Lions"),
      menCat.id,
      ["Ш. Ниязов"],
      "М. Гурбанов",
    ),
    team(
      L("Ahal Bulls", "Ахал Буллз", "Ahal Bulls"),
      menCat.id,
      ["Б. Аманов"],
      "Д. Сейидов",
    ),
  ];

  const womenNames = [
    "Ашхабад Лайонессы",
    "Балкан Перлз",
    "Мары Роузес",
    "Ахал Старз",
    "Дашогуз Свонс",
    "Лебап Дольфинз",
    "Сердар Файрз",
    "Туркменабат Доувз",
  ];
  const womenTeams = womenNames.map((n) =>
    team(L(n, n, n), womenCat.id, ["Игрок"], "Тренер"),
  );
  // İlk 4 → Grup A, sonraki 4 → Grup B.
  womenTeams.forEach((t, i) => {
    t.group = i < 4 ? "A" : "B";
  });

  const u18Names = [
    "U18 Aşgabat",
    "U18 Балкан",
    "U18 Мары",
    "U18 Дашогуз",
    "U18 Лебап",
    "U18 Ахал",
    "U18 Туркменабат",
    "U18 Сердар",
  ];
  const u18Teams = u18Names.map((n) =>
    team(L(n, n, n), u18Cat.id, ["Игрок 1", "Игрок 2"], "Тренер"),
  );

  const teams = [...menTeams, ...womenTeams, ...u18Teams];

  /* ---------------------------------------------------------- Matches */
  const mctx = (categoryId: number) => ({
    tournament_id: tId,
    category_id: categoryId,
    nextId: id,
  });

  // Мужчины — лига, два круга; первые туры сыграны.
  const menMatches = materializeDraftMatches(
    generateRoundRobin(
      menTeams.map((t) => t.id),
      { legs: 2 },
    ),
    mctx(menCat.id),
  );
  menMatches.forEach((m, i) => {
    m.court_id = courtIds[i % 2];
    m.datetime = new Date(2027, 1, 1 + Math.floor(i / 2), 17).toISOString();
    if (i < 12) {
      m.status = "finished";
      m.home_score = 70 + ((i * 7) % 25);
      m.away_score = 60 + ((i * 5) % 22);
    }
  });

  // Женщины — 2 группы (по назначению), все групповые сыграны, затем плей-офф.
  const womenGroupArrays = [
    womenTeams.slice(0, 4).map((t) => t.id),
    womenTeams.slice(4).map((t) => t.id),
  ];
  const womenGroups = materializeDraftMatches(
    generateGroupMatches(womenGroupArrays, { legs: 1 }),
    mctx(womenCat.id),
  );
  womenGroups.forEach((m, i) => {
    m.court_id = courtIds[i % 2];
    m.datetime = new Date(2027, 1, 2 + (i % 6), 15).toISOString();
    m.status = "finished";
    m.home_score = 58 + ((i * 5) % 24);
    m.away_score = 50 + ((i * 4) % 20);
  });
  let womenPlayoff = materializeDraftMatches(
    buildPlayoffDrafts(groupOrder(womenGroups), {
      qualifiers: 2,
      third_place: true,
      placement: true,
    }),
    mctx(womenCat.id),
  );
  // Полуфиналы сыграны → финал и матч за 3-е заполняются автоматически.
  womenPlayoff
    .filter((m) => m.round_index === 0)
    .forEach((m, i) => {
      if (m.home_team_id != null && m.away_team_id != null) {
        m.status = "finished";
        m.home_score = 72 + i * 2;
        m.away_score = 66 + i;
        m.court_id = courtIds[0];
        m.datetime = new Date(2027, 1, 10, 14 + i * 2).toISOString();
      }
    });
  womenPlayoff = resolveAdvancements(womenPlayoff);
  // Классификационные матчи (5/7 место) сыграны.
  womenPlayoff
    .filter((m) => m.stage_type === "playoff" && m.round_index == null)
    .forEach((m, i) => {
      if (m.home_team_id != null && m.away_team_id != null) {
        m.status = "finished";
        m.home_score = 61 + i * 3;
        m.away_score = 55 + i;
        m.court_id = courtIds[1];
        m.datetime = new Date(2027, 1, 11, 12 + i * 2).toISOString();
      }
    });
  const womenMatches = [...womenGroups, ...womenPlayoff];

  // Юноши U18 — тек эleme, çeyrek finaller сыграны.
  let u18Matches = materializeDraftMatches(
    generateSingleElim(
      u18Teams.map((t) => t.id),
      { seeded: true, third_place: true },
    ),
    mctx(u18Cat.id),
  );
  u18Matches
    .filter((m) => m.round_index === 0)
    .forEach((m, i) => {
      if (m.home_team_id != null && m.away_team_id != null) {
        m.status = "finished";
        m.home_score = 78 + i * 3;
        m.away_score = 70 + i * 2;
        m.court_id = courtIds[0];
        m.datetime = new Date(2027, 1, 6, 10 + i * 2).toISOString();
      }
    });
  u18Matches = resolveAdvancements(u18Matches);

  const matches = [...menMatches, ...womenMatches, ...u18Matches];

  return {
    seq,
    tournaments: [tournament],
    ageCategories,
    categories,
    courts,
    teams,
    matches,
  };
}
