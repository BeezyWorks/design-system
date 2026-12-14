import React from 'react'
import type {Meta, StoryObj} from '@storybook/react-native-web-vite'
import {Stack} from '../Stack'
import {Text} from '../Text'
import {FloatingCard} from './FloatingCard'

const meta = {
  title: 'Overlays/FloatingCard',
  component: FloatingCard,
  parameters: {layout: 'fullscreen'},
  render: () => (
    <Stack height={420}>
      <Text content rtl>
        יתגבר כארי לעמוד בבוקר לעבודת בוראו
      </Text>
      <FloatingCard>
        <Stack gap="sm">
          <Text content rtl bold>
            יתגבר
          </Text>
          <Text variant="titleSerif">to prevail, have strength</Text>
        </Stack>
      </FloatingCard>
    </Stack>
  ),
} satisfies Meta<typeof FloatingCard>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
