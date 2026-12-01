import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  AppState,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { localDateKey, msUntilNextLocalMidnight } from './src/dates';
import { addHabit, AppData, isDoneOn, toggleCheckIn } from './src/habits';
import { loadAppData, saveAppData } from './src/storage';
import { currentStreak, streakLabel } from './src/streaks';

// Fire a little after midnight so the clock already reads the new date.
const MIDNIGHT_MARGIN_MS = 1_000;

function newHabitId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [name, setName] = useState('');
  const [today, setToday] = useState(() => localDateKey(new Date()));

  // Latest data, so quick successive taps build on each other.
  const dataRef = useRef<AppData | null>(null);
  // Saves run one after another, in the order the changes happened.
  const saveQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    loadAppData().then(
      (loaded) => {
        dataRef.current = loaded;
        setData(loaded);
      },
      (error: unknown) => {
        console.warn('Could not load habits', error);
        setLoadFailed(true);
      },
    );
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(localDateKey(new Date()));
    });
    return () => subscription.remove();
  }, []);

  // Roll the screen over at local midnight while it stays in the foreground.
  // A timer that fires early (date unchanged) re-arms itself; otherwise the
  // new `today` re-runs this effect, which arms the next one.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const arm = () => {
      timer = setTimeout(() => {
        const now = localDateKey(new Date());
        if (now === today) arm();
        else setToday(now);
      }, msUntilNextLocalMidnight(new Date()) + MIDNIGHT_MARGIN_MS);
    };
    arm();
    return () => clearTimeout(timer);
  }, [today]);

  // Toggling replaces `checkIns` but keeps `habits` (the list's data), and a
  // new day changes only `today`, so the rows need this to re-render.
  const checkIns = data?.checkIns;
  const listExtraData = useMemo(() => ({ checkIns, today }), [checkIns, today]);

  function commit(next: AppData) {
    dataRef.current = next;
    setData(next);
    saveQueue.current = saveQueue.current
      .then(() => saveAppData(next))
      .catch((error: unknown) => console.warn('Could not save habits', error));
  }

  function onAdd() {
    const current = dataRef.current;
    if (!current) return;
    const next = addHabit(current, name, newHabitId(), new Date());
    if (next === current) return;
    commit(next);
    setName('');
  }

  function onToggle(habitId: string) {
    const current = dataRef.current;
    if (!current) return;
    // The date at the moment of the tap, not the screen's `today`, which may
    // still be yesterday's if the app stayed open across midnight.
    const tapDate = localDateKey(new Date());
    if (tapDate !== today) setToday(tapDate);
    commit(toggleCheckIn(current, habitId, tapDate));
  }

  if (loadFailed) {
    return (
      <View style={styles.centered}>
        <Text>Your habits could not be loaded. Please restart the app.</Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator />
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          onSubmitEditing={onAdd}
          placeholder="New habit"
          returnKeyType="done"
          accessibilityLabel="New habit name"
        />
        <Pressable style={styles.addButton} onPress={onAdd} accessibilityRole="button">
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={data.habits}
        keyExtractor={(habit) => habit.id}
        extraData={listExtraData}
        contentContainerStyle={data.habits.length === 0 && styles.emptyList}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No habits yet. Add your first one above.</Text>
        }
        renderItem={({ item }) => {
          const done = isDoneOn(data, item.id, today);
          const streak = streakLabel(currentStreak(data.checkIns[item.id] ?? [], today));
          return (
            <Pressable
              style={styles.row}
              onPress={() => onToggle(item.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: done }}
            >
              <View style={[styles.box, done && styles.boxDone]}>
                {done && <Text style={styles.tick}>✓</Text>}
              </View>
              <View style={styles.habitText}>
                <Text style={[styles.habitName, done && styles.habitNameDone]}>{item.name}</Text>
                {streak !== null && <Text style={styles.streak}>{streak}</Text>}
              </View>
            </Pressable>
          );
        }}
      />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: 64,
    paddingHorizontal: 16,
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#2563eb',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ddd',
  },
  box: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#888',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: {
    backgroundColor: '#16a34a',
    borderColor: '#16a34a',
  },
  tick: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  habitText: {
    flexDirection: 'column',
    flexShrink: 1,
  },
  habitName: {
    fontSize: 16,
    flexShrink: 1,
  },
  habitNameDone: {
    color: '#666',
  },
  streak: {
    fontSize: 13,
    color: '#888',
    marginTop: 2,
  },
});
