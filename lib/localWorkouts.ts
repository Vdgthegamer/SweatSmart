import { createContext } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createOutbox } from './outbox'

export const outbox = createOutbox(AsyncStorage)

export const SyncRevision = createContext(0)
