import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {HexTabs} from './HexTabs'

const diamond = 'M50 0L100 50L50 100L0 50Z'

const meta = {
  title: 'Navigation/HexTabs',
  component: HexTabs,
  parameters: {layout: 'padded'},
  args: {
    active: 'two',
    onSelect: () => {},
    tabs: [
      {key: 'one', label: 'One', glyph: diamond, progress: 1},
      {key: 'two', label: 'Two', glyph: diamond, progress: 0.4},
      {key: 'three', label: 'Three', glyph: diamond, progress: 0.1},
      {key: 'four', label: 'Four', glyph: diamond},
    ],
  },
} satisfies Meta<typeof HexTabs>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
