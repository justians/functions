import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { tools, type Tool } from '@/tools';

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  // iOS adds its own insets through contentInsetAdjustmentBehavior.
  const bottomInset = process.env.EXPO_OS === 'ios' ? 0 : insets.bottom;

  return (
    <FlatList
      data={tools}
      numColumns={2}
      keyExtractor={(tool) => tool.name}
      renderItem={({ item }) => <ToolTile tool={item} />}
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.grid, { paddingBottom: bottomInset + Spacing.two }]}
      contentInsetAdjustmentBehavior="automatic"
    />
  );
}

function ToolTile({ tool }: { tool: Tool }) {
  const theme = useTheme();

  return (
    <View style={styles.cell}>
      <Glass style={styles.glass}>
        <Link href={tool.route} asChild>
          <Pressable accessibilityRole="button" style={({ pressed }) => pressed && styles.pressed}>
            <View style={styles.tile}>
              <SymbolView name={tool.icon} size={36} tintColor={theme.text} />
              <ThemedText type="smallBold" style={styles.name}>
                {tool.name}
              </ThemedText>
            </View>
          </Pressable>
        </Link>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.two,
  },
  cell: {
    width: '50%',
    padding: Spacing.two,
  },
  glass: {
    borderRadius: Spacing.four,
  },
  tile: {
    minHeight: 128,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    padding: Spacing.three,
  },
  name: {
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
