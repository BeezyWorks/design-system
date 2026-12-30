import React from 'react'
import {SafeAreaProvider} from 'react-native-safe-area-context'
import {Screen, useScreenBottomInset} from '../Screen'
import {SettingsCard} from '../SettingsCard'
import {useRtl} from '../../layout'
import {renderWithTheme} from '../../testing/renderWithTheme'

const metrics = {
  frame: {x: 0, y: 0, width: 390, height: 844},
  insets: {top: 47, bottom: 34, left: 0, right: 0},
}

const insetOf = (edgeToEdge?: boolean) => {
  let inset: number | undefined
  const Probe = () => {
    inset = useScreenBottomInset()
    return null
  }
  renderWithTheme(
    <SafeAreaProvider initialMetrics={metrics}>
      <Screen edgeToEdge={edgeToEdge}>
        <Probe />
      </Screen>
    </SafeAreaProvider>,
  )
  return inset
}

describe('Screen edgeToEdge', () => {
  it('hands the home indicator inset to the content', () => {
    expect(insetOf(true)).toBe(34)
  })
  it('keeps it on the screen by default', () => {
    expect(insetOf()).toBe(0)
  })
})

describe('SettingsCard rtl', () => {
  const scopeOf = (rtl?: boolean) => {
    let scope: boolean | undefined
    const Probe = () => {
      scope = useRtl()
      return null
    }
    renderWithTheme(
      <SettingsCard title="Data" rtl={rtl}>
        <Probe />
      </SettingsCard>,
    )
    return scope
  }
  it('is right to left unless told otherwise', () => {
    expect(scopeOf()).toBe(true)
    expect(scopeOf(false)).toBe(false)
  })
})
