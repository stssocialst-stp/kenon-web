import { createContext, useContext, type ReactNode } from 'react'

/** Inside <ViewOnly>, form dialogs render their fields disabled with only a Close button: the "Visualizar" mode of a record. */
const Ctx = createContext(false)
export const ViewOnly = ({ children }: { children: ReactNode }) => <Ctx.Provider value>{children}</Ctx.Provider>
export const useViewOnly = () => useContext(Ctx)
