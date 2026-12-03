(function (root) {
  'use strict';

  const LOCATIONS = ['Home', 'Gym', 'Outdoor'];
  const DAY_MS = 86400000;

  function number(value, fallback = 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  function validISODate(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split('-').map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    return parsed.getUTCFullYear() === year &&
      parsed.getUTCMonth() === month - 1 &&
      parsed.getUTCDate() === day;
  }

  function localISODate(date) {
    return date.getFullYear() + '-' +
      String(date.getMonth() + 1).padStart(2, '0') + '-' +
      String(date.getDate()).padStart(2, '0');
  }

  function completedSet(exercise, set) {
    if (!set || typeof set !== 'object') return false;
    if ((exercise.measurement || 'reps') === 'reps') {
      if (set.reps === '' || set.reps == null) return false;
      const reps = Number(set.reps);
      return Number.isFinite(reps) && Number.isInteger(reps) && reps > 0;
    }
    if (set.value === '' || set.value == null) return false;
    const value = Number(set.value);
    return Number.isFinite(value) && value > 0;
  }

  function sessionMinutes(session) {
    const saved = session && session.durationMinutes;
    if (saved !== '' && saved != null && Number.isFinite(Number(saved)) && Number(saved) >= 0) {
      return Math.max(0, Number(saved));
    }
    if (typeof session?.startTime !== 'string' || typeof session?.endTime !== 'string') return 0;
    const clock = value => {
      const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
      return match ? Number(match[1]) * 60 + Number(match[2]) : null;
    };
    const start = clock(session.startTime);
    const end = clock(session.endTime);
    if (start == null || end == null || start === end) return 0;
    return end >= start ? end - start : 1440 - start + end;
  }

  function resolveRange(options, today) {
    const range = options.range || '30d';
    if (range === 'custom') {
      const start = options.startDate;
      const end = options.endDate;
      if (!validISODate(start) || !validISODate(end) || start > end) {
        return { start: null, end: null, label: 'Custom range', valid: false };
      }
      return { start, end, label: start + ' to ' + end, valid: true };
    }

    const days = ({ '7d': 7, '30d': 30, '90d': 90, '6m': 183, '1y': 365 })[range] || 30;
    const endDate = new Date(today + 'T12:00:00');
    endDate.setDate(endDate.getDate() - (days - 1));
    const start = localISODate(endDate);
    const labels = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', '6m': 'Last 6 months', '1y': 'Last 12 months' };
    return { start, end: today, label: labels[range] || labels['30d'], valid: true };
  }

  function startOfWeek(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
    return result;
  }

  function makeTrend(sessions, range) {
    const start = new Date(range.start + 'T12:00:00');
    const end = new Date(range.end + 'T12:00:00');
    const spanDays = Math.round((end - start) / DAY_MS) + 1;
    const mode = spanDays <= 7 ? 'day' : spanDays <= 90 ? 'week' : 'month';
    const buckets = new Map();

    for (let cursor = new Date(start); cursor <= end; cursor.setDate(cursor.getDate() + 1)) {
      let key;
      let label;
      if (mode === 'day') {
        key = localISODate(cursor);
        label = cursor.toLocaleDateString(undefined, { weekday: 'short' });
      } else if (mode === 'week') {
        const monday = startOfWeek(cursor);
        key = localISODate(monday);
        label = monday.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      } else {
        key = cursor.getFullYear() + '-' + String(cursor.getMonth() + 1).padStart(2, '0');
        label = cursor.toLocaleDateString(undefined, { month: 'short' });
      }
      if (!buckets.has(key)) buckets.set(key, { key, label, sessions: 0, minutes: 0, sets: 0 });
    }

    sessions.forEach(session => {
      const date = new Date(session.date + 'T12:00:00');
      let key;
      if (mode === 'day') key = session.date;
      else if (mode === 'week') key = localISODate(startOfWeek(date));
      else key = session.date.slice(0, 7);
      const bucket = buckets.get(key);
      if (!bucket) return;
      bucket.sessions += 1;
      bucket.minutes += sessionMinutes(session);
      bucket.sets += (session.exercises || []).reduce((total, exercise) => {
        if (!exercise || exercise.status === 'skipped') return total;
        return total + (Array.isArray(exercise.sets) ? exercise.sets.filter(set => completedSet(exercise, set)).length : 0);
      }, 0);
    });

    return Array.from(buckets.values());
  }

  function analyze(allSessions, options = {}) {
    const today = validISODate(options.today) ? options.today : localISODate(new Date());
    const range = resolveRange(options, today);
    const chosenLocation = options.location || 'All';

    if (!range.valid) {
      return {
        validRange: false, range, location: chosenLocation, sessions: [], workouts: 0,
        minutes: 0, sets: 0, reps: 0, volumeKg: 0, uniqueExercises: 0,
        averageMinutes: 0, activeDays: 0, timeMinutes: 0, distanceKm: 0,
        byLocation: LOCATIONS.map(location => ({ location, workouts: 0, minutes: 0, sets: 0, reps: 0, volumeKg: 0 })),
        muscles: [], trend: []
      };
    }

    const periodSessions = (Array.isArray(allSessions) ? allSessions : [])
      .filter(session => session && validISODate(session.date) &&
        session.date >= range.start && session.date <= range.end)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date) ||
        String(a.startTime || '').localeCompare(String(b.startTime || '')));
    const sessions = periodSessions.filter(session =>
      chosenLocation === 'All' || chosenLocation === 'Both' || session.location === chosenLocation
    );

    let minutes = 0;
    let sets = 0;
    let reps = 0;
    let volumeKg = 0;
    let timeMinutes = 0;
    let distanceKm = 0;
    const exerciseNames = new Set();
    const muscleMap = new Map();
    const locationMap = new Map(LOCATIONS.map(location => [location, {
      location, workouts: 0, minutes: 0, sets: 0, reps: 0, volumeKg: 0
    }]));
    const activeDates = new Set();

    sessions.forEach(session => {
      const duration = sessionMinutes(session);
      minutes += duration;
      activeDates.add(session.date);
      (Array.isArray(session.exercises) ? session.exercises : []).forEach(exercise => {
        if (!exercise || exercise.status === 'skipped') return;
        const completed = (Array.isArray(exercise.sets) ? exercise.sets : [])
          .filter(set => completedSet(exercise, set));
        if (!completed.length) return;

        const name = String(exercise.name || 'Unnamed exercise').trim();
        if (name) exerciseNames.add(name.toLocaleLowerCase());

        const muscle = String(exercise.muscle || 'Unassigned').trim() || 'Unassigned';
        const muscleStats = muscleMap.get(muscle) || { muscle, sets: 0, reps: 0 };
        muscleStats.sets += completed.length;

        completed.forEach(set => {
          sets += 1;
          if ((exercise.measurement || 'reps') === 'reps') {
            const repCount = number(set.reps);
            reps += repCount;
            muscleStats.reps += repCount;
            const load = number(set.weight);
            if (load > 0) {
              const work = load * repCount;
              volumeKg += work;
            }
          } else if (exercise.measurement === 'seconds') {
            timeMinutes += number(set.value) / 60;
          } else if (exercise.measurement === 'minutes') {
            timeMinutes += number(set.value);
          } else if (exercise.measurement === 'distance') {
            distanceKm += number(set.value);
          }
        });
        muscleMap.set(muscle, muscleStats);
      });
    });

    periodSessions.forEach(session => {
      const stats = locationMap.get(session.location);
      if (!stats) return;
      stats.workouts += 1;
      stats.minutes += sessionMinutes(session);
      (Array.isArray(session.exercises) ? session.exercises : []).forEach(exercise => {
        if (!exercise || exercise.status === 'skipped') return;
        (Array.isArray(exercise.sets) ? exercise.sets : [])
          .filter(set => completedSet(exercise, set))
          .forEach(set => {
            stats.sets += 1;
            if ((exercise.measurement || 'reps') === 'reps') {
              const repCount = number(set.reps);
              stats.reps += repCount;
              const load = number(set.weight);
              if (load > 0) stats.volumeKg += load * repCount;
            }
          });
      });
    });
    const byLocation = LOCATIONS.map(location => locationMap.get(location));
    const muscles = Array.from(muscleMap.values()).sort((a, b) => b.sets - a.sets || a.muscle.localeCompare(b.muscle));

    return {
      validRange: true,
      range,
      location: chosenLocation,
      sessions,
      workouts: sessions.length,
      minutes,
      sets,
      reps,
      volumeKg,
      uniqueExercises: exerciseNames.size,
      averageMinutes: sessions.length ? minutes / sessions.length : 0,
      activeDays: activeDates.size,
      timeMinutes,
      distanceKm,
      byLocation,
      muscles,
      trend: makeTrend(sessions, range)
    };
  }

  root.FORMAAnalytics = { analyze, completedSet, sessionMinutes, validISODate };
})(typeof window !== 'undefined' ? window : globalThis);
