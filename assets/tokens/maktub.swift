// Maktub 0.2.0 · Automático: gerado a partir de maktub.tokens.json. Não edite à mão.
import SwiftUI

public struct MkPalette: Sendable {
    public let bg: Color
    public let surf: Color
    public let surf2: Color
    public let ink: Color
    public let mute: Color
    public let accent: Color
    public let on: Color
    public let acc2: Color
    public let acc3: Color
    public let base: Color
    public let line: Color
    public let ok: Color
    public let err: Color
    public let warn: Color
}

public enum Mk {
    /// Catppuccin Mocha
    public static let mocha = MkPalette(
        bg: Color(red: 0.067, green: 0.067, blue: 0.106),
        surf: Color(red: 0.094, green: 0.094, blue: 0.145),
        surf2: Color(red: 0.118, green: 0.118, blue: 0.180),
        ink: Color(red: 0.804, green: 0.839, blue: 0.957),
        mute: Color(red: 0.651, green: 0.678, blue: 0.784),
        accent: Color(red: 0.537, green: 0.863, blue: 0.922),
        on: Color(red: 0.102, green: 0.086, blue: 0.145),
        acc2: Color(red: 0.961, green: 0.761, blue: 0.906),
        acc3: Color(red: 0.580, green: 0.886, blue: 0.835),
        base: Color(red: 0.067, green: 0.067, blue: 0.106),
        line: Color(red: 0.804, green: 0.839, blue: 0.957, opacity: 0.09),
        ok: Color(red: 0.651, green: 0.890, blue: 0.631),
        err: Color(red: 0.953, green: 0.545, blue: 0.659),
        warn: Color(red: 0.976, green: 0.886, blue: 0.686)
    )
    /// Catppuccin Latte
    public static let latte = MkPalette(
        bg: Color(red: 0.937, green: 0.945, blue: 0.961),
        surf: Color(red: 1.000, green: 1.000, blue: 1.000),
        surf2: Color(red: 0.902, green: 0.914, blue: 0.937),
        ink: Color(red: 0.298, green: 0.310, blue: 0.412),
        mute: Color(red: 0.388, green: 0.400, blue: 0.482),
        accent: Color(red: 0.000, green: 0.431, blue: 0.671),
        on: Color(red: 1.000, green: 1.000, blue: 1.000),
        acc2: Color(red: 0.827, green: 0.380, blue: 0.710),
        acc3: Color(red: 0.090, green: 0.573, blue: 0.600),
        base: Color(red: 0.737, green: 0.753, blue: 0.800),
        line: Color(red: 0.298, green: 0.310, blue: 0.412, opacity: 0.12),
        ok: Color(red: 0.231, green: 0.592, blue: 0.149),
        err: Color(red: 0.824, green: 0.059, blue: 0.224),
        warn: Color(red: 0.749, green: 0.451, blue: 0.000)
    )
    /// automático: segue o tema do sistema
    public static func palette(for scheme: ColorScheme) -> MkPalette { scheme == .dark ? mocha : latte }

    public enum space {
        public static let s0: CGFloat = 0
        public static let s2: CGFloat = 2
        public static let s4: CGFloat = 4
        public static let s8: CGFloat = 8
        public static let s12: CGFloat = 12
        public static let s16: CGFloat = 16
        public static let s20: CGFloat = 20
        public static let s24: CGFloat = 24
        public static let s32: CGFloat = 32
        public static let s40: CGFloat = 40
        public static let s48: CGFloat = 48
        public static let s64: CGFloat = 64
        public static let s80: CGFloat = 80
    }
    public enum radius {
        public static let s: CGFloat = 6
        public static let m: CGFloat = 8
        public static let l: CGFloat = 12
        /// canto contínuo (G2) em todo lugar, como o hardware da Apple
        public static let style: RoundedCornerStyle = .continuous
    }
    /// a forma padrão do Maktub: retângulo com canto contínuo (G2)
    public static func shape(_ r: CGFloat = radius.m) -> RoundedRectangle { RoundedRectangle(cornerRadius: r, style: .continuous) }
    /// mola suave: 420ms
    public static let spring = Animation.spring(duration: 0.42, bounce: 0.18)
}
