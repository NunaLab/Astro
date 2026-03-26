# Guía UX Premium - Astro Launchpad

> **Objetivo**: Crear una experiencia de usuario de nivel premium que maximice engagement, conversión y retención usando principios de psicología conductual y las mejores prácticas de pump.fun y plataformas líderes.

---

## 1. ARQUITECTURA DE LA EXPERIENCIA

### 1.1 Principio Core: Simplicidad Extrema

```
┌─────────────────────────────────────────────────────────────────┐
│ FLUJO DE CREACIÓN DE TOKEN: 3 PASOS MÁXIMO                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   PASO 1: Información Básica (5 segundos)                       │
│   ┌─────────────────────────────────────────────┐               │
│   │ [Logo] Arrastra o haz clic                  │               │
│   │ ┌───────────────────────────────────────┐   │               │
│   │ │ Nombre del Token                      │   │               │
│   │ └───────────────────────────────────────┘   │               │
│   │ ┌───────────────────────────────────────┐   │               │
│   │ │ Símbolo (ej: ASTRO)                   │   │               │
│   │ └───────────────────────────────────────┘   │               │
│   │ ┌───────────────────────────────────────┐   │               │
│   │ │ Descripción (opcional)                │   │               │
│   │ └───────────────────────────────────────┘   │               │
│   └─────────────────────────────────────────────┘               │
│                                                                 │
│   PASO 2: Confirmar (2 segundos)                                │
│   ┌─────────────────────────────────────────────┐               │
│   │ Preview del token + Costo: 0.01 XLM         │               │
│   │         [🚀 LANZAR TOKEN]                   │               │
│   └─────────────────────────────────────────────┘               │
│                                                                 │
│   PASO 3: Celebración (automático)                              │
│   ┌─────────────────────────────────────────────┐               │
│   │ 🎉 ¡Token Creado!                           │               │
│   │ [Compartir] [Trading] [Ver en Explorer]     │               │
│   └─────────────────────────────────────────────┘               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Layout Principal (Desktop)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ HEADER: Logo | Search | [Crear Token] | Wallet                           │
├───────────────┬──────────────────────────────────────┬───────────────────┤
│ LEFT SIDEBAR  │           MAIN CONTENT               │   RIGHT PANEL     │
│ (200px)       │           (flexible)                 │   (350px)         │
│               │                                      │                   │
│ 🏠 Home       │ ┌────────────────────────────────┐   │ 🔥 TRENDING       │
│ 🚀 Crear      │ │                                │   │ ├─ Token A +125%  │
│ 📊 Trading    │ │     FEATURED TOKEN             │   │ ├─ Token B +89%   │
│ 💼 Portfolio  │ │     (Hero Card Rotativo)       │   │ └─ Token C +67%   │
│ 👥 Community  │ │                                │   │                   │
│               │ └────────────────────────────────┘   │ 📈 ACTIVIDAD      │
│ ───────────── │                                      │ (Live Feed)       │
│ 🏆 Leaderboard│ ┌────────────────────────────────┐   │ ├─ 0x4f.. compró  │
│ ⚙️ Settings   │ │ Token Grid (3-4 columnas)      │   │ │  500 DOGE       │
│               │ │ [Card] [Card] [Card] [Card]    │   │ ├─ 0x8a.. vendió  │
│               │ │ [Card] [Card] [Card] [Card]    │   │ │  200 PEPE       │
│               │ │ ...infinite scroll...          │   │ └─ Nuevo token!   │
│               │ └────────────────────────────────┘   │     MOON creado   │
│               │                                      │                   │
└───────────────┴──────────────────────────────────────┴───────────────────┘
```

### 1.3 Layout Mobile (Mobile-First)

```
┌─────────────────────────────────┐
│ Header: Logo | Search | Wallet  │
├─────────────────────────────────┤
│ ┌─────────────────────────────┐ │
│ │ Featured Carousel           │ │
│ │ ← [Card] [Card] [Card] →    │ │
│ └─────────────────────────────┘ │
├─────────────────────────────────┤
│ [Trending] [New] [Graduating]   │
│ ─────────────────────────────── │
│ ┌─────────────────────────────┐ │
│ │ Token Card                  │ │
│ │ Logo | Name | Price | +XX%  │ │
│ │ [Quick Buy 1 XLM]           │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ Token Card                  │ │
│ │ ...                         │ │
│ └─────────────────────────────┘ │
│ (infinite scroll)               │
├─────────────────────────────────┤
│ [🏠] [🔍] [➕] [💼] [👤]         │
│  Home Search Create Port Profile│
└─────────────────────────────────┘
```

---

## 2. COMPONENTES CLAVE DE UX

### 2.1 Token Card (Componente Principal)

```tsx
// Estructura del Token Card Premium
<TokenCard className="group hover:scale-[1.02] transition-all duration-200">
  {/* Header con Badges */}
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2">
      <Avatar src={token.image} className="w-10 h-10 ring-2 ring-primary/20" />
      <div>
        <h3 className="font-bold">{token.name}</h3>
        <span className="text-xs text-muted">${token.symbol}</span>
      </div>
    </div>
    {token.trending && <Badge variant="fire">🔥 #{token.trendingRank}</Badge>}
    {token.new && <Badge variant="new">✨ NEW</Badge>}
  </div>

  {/* Precio con Animación */}
  <div className="mt-3">
    <AnimatedNumber
      value={token.price}
      className="text-2xl font-bold"
      format="currency"
    />
    <PriceChange
      value={token.change24h}
      className={cn(
        "text-sm font-medium",
        token.change24h > 0 ? "text-green-500" : "text-red-500"
      )}
    />
  </div>

  {/* Bonding Curve Progress */}
  <div className="mt-3">
    <div className="flex justify-between text-xs mb-1">
      <span>Bonding Curve</span>
      <span>{token.curveProgress}%</span>
    </div>
    <Progress
      value={token.curveProgress}
      className="h-2"
      indicatorClassName={cn(
        token.curveProgress > 80 ? "bg-gradient-to-r from-orange-500 to-red-500 animate-pulse" :
        token.curveProgress > 50 ? "bg-gradient-to-r from-yellow-500 to-orange-500" :
        "bg-gradient-to-r from-green-500 to-yellow-500"
      )}
    />
    {token.curveProgress > 90 && (
      <span className="text-xs text-orange-500 animate-pulse">
        ⚡ ¡Casi graduándose!
      </span>
    )}
  </div>

  {/* Métricas Sociales */}
  <div className="flex justify-between mt-3 text-xs text-muted">
    <span>👥 {formatNumber(token.holders)} holders</span>
    <span>📊 {formatNumber(token.volume24h)} XLM vol</span>
    <span>💰 {formatNumber(token.marketCap)} mcap</span>
  </div>

  {/* Quick Actions */}
  <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
    <Button size="sm" variant="primary" className="flex-1">
      Comprar
    </Button>
    <Button size="sm" variant="ghost">
      <HeartIcon className="w-4 h-4" />
    </Button>
    <Button size="sm" variant="ghost">
      <ShareIcon className="w-4 h-4" />
    </Button>
  </div>
</TokenCard>
```

### 2.2 Trading Interface Premium

```tsx
// Trading Widget con Feedback Premium
<TradingWidget>
  {/* Tabs */}
  <Tabs defaultValue="buy">
    <TabsList className="grid grid-cols-2">
      <TabsTrigger value="buy" className="data-[state=active]:bg-green-500">
        Comprar
      </TabsTrigger>
      <TabsTrigger value="sell" className="data-[state=active]:bg-red-500">
        Vender
      </TabsTrigger>
    </TabsList>

    <TabsContent value="buy">
      {/* Quick Amount Buttons */}
      <div className="flex gap-2 mb-4">
        {[1, 10, 50, 100].map(amount => (
          <Button
            key={amount}
            variant="outline"
            size="sm"
            onClick={() => setAmount(amount)}
            className="flex-1"
          >
            {amount} XLM
          </Button>
        ))}
        <Button variant="outline" size="sm" onClick={() => setAmount(balance)}>
          MAX
        </Button>
      </div>

      {/* Input con Preview */}
      <div className="space-y-4">
        <div className="relative">
          <Input
            type="number"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0.00"
            className="text-2xl font-bold pr-16"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted">
            XLM
          </span>
        </div>

        {/* Flecha animada */}
        <div className="flex justify-center">
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            <ArrowDownIcon className="w-6 h-6 text-primary" />
          </motion.div>
        </div>

        {/* Output estimado */}
        <div className="bg-muted/50 rounded-lg p-4">
          <div className="flex justify-between items-center">
            <span className="text-muted">Recibirás (estimado)</span>
            <AnimatedNumber
              value={estimatedTokens}
              className="text-xl font-bold"
            />
          </div>
          <div className="flex justify-between text-xs text-muted mt-2">
            <span>Slippage: {slippage}%</span>
            <span>Fee: 0.30%</span>
          </div>
        </div>

        {/* Slippage Selector */}
        <div className="flex items-center gap-2">
          <span className="text-sm">Slippage:</span>
          {[0.5, 1, 3].map(s => (
            <Button
              key={s}
              size="xs"
              variant={slippage === s ? "primary" : "ghost"}
              onClick={() => setSlippage(s)}
            >
              {s}%
            </Button>
          ))}
        </div>

        {/* Submit Button */}
        <Button
          className="w-full h-14 text-lg font-bold"
          disabled={!amount || isLoading}
          onClick={handleBuy}
        >
          {isLoading ? (
            <Spinner className="mr-2" />
          ) : (
            <>
              🚀 Comprar {token.symbol}
            </>
          )}
        </Button>
      </div>
    </TabsContent>
  </Tabs>
</TradingWidget>
```

### 2.3 Live Activity Feed

```tsx
// Feed de Actividad en Tiempo Real
<ActivityFeed>
  <AnimatePresence mode="popLayout">
    {activities.map((activity, index) => (
      <motion.div
        key={activity.id}
        initial={{ opacity: 0, x: -20, height: 0 }}
        animate={{ opacity: 1, x: 0, height: "auto" }}
        exit={{ opacity: 0, x: 20, height: 0 }}
        transition={{ duration: 0.3 }}
        className={cn(
          "flex items-center gap-3 p-3 rounded-lg",
          activity.type === 'buy' && "bg-green-500/10 border-l-2 border-green-500",
          activity.type === 'sell' && "bg-red-500/10 border-l-2 border-red-500",
          activity.type === 'launch' && "bg-purple-500/10 border-l-2 border-purple-500",
          activity.type === 'graduate' && "bg-yellow-500/10 border-l-2 border-yellow-500"
        )}
      >
        {/* Icon */}
        <div className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center",
          activity.type === 'buy' && "bg-green-500",
          activity.type === 'sell' && "bg-red-500",
          activity.type === 'launch' && "bg-purple-500",
          activity.type === 'graduate' && "bg-yellow-500"
        )}>
          {activity.type === 'buy' && "💰"}
          {activity.type === 'sell' && "📤"}
          {activity.type === 'launch' && "🚀"}
          {activity.type === 'graduate' && "🎓"}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm truncate">
              {shortenAddress(activity.address)}
            </span>
            <span className="text-muted text-sm">
              {activity.type === 'buy' && 'compró'}
              {activity.type === 'sell' && 'vendió'}
              {activity.type === 'launch' && 'lanzó'}
              {activity.type === 'graduate' && '¡graduó!'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <Avatar src={activity.token.image} className="w-4 h-4" />
            <span className="font-medium">{activity.token.symbol}</span>
            {activity.amount && (
              <span className="text-muted">
                {formatNumber(activity.amount)} tokens
              </span>
            )}
          </div>
        </div>

        {/* Timestamp */}
        <span className="text-xs text-muted whitespace-nowrap">
          {formatRelativeTime(activity.timestamp)}
        </span>
      </motion.div>
    ))}
  </AnimatePresence>
</ActivityFeed>
```

---

## 3. PSICOLOGÍA DEL USUARIO

### 3.1 Triggers de FOMO (Fear of Missing Out)

```tsx
// Componentes que generan urgencia

// 1. Bonding Curve casi llena
{curveProgress > 80 && (
  <Alert variant="warning" className="animate-pulse">
    <FlameIcon className="h-4 w-4" />
    <AlertTitle>¡Curve al {curveProgress}%!</AlertTitle>
    <AlertDescription>
      Solo quedan {tokensRemaining.toLocaleString()} tokens antes de graduarse a DEX
    </AlertDescription>
  </Alert>
)}

// 2. Precio subiendo rápido
{priceVelocity > 10 && (
  <Badge variant="destructive" className="animate-bounce">
    🔥 +{priceVelocity}% en 5 min
  </Badge>
)}

// 3. Whale Alert
{isWhaleActivity && (
  <motion.div
    initial={{ scale: 0 }}
    animate={{ scale: 1 }}
    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-lg"
  >
    🐋 ¡Whale Alert! {whaleAddress} compró {whaleAmount} tokens
  </motion.div>
)}

// 4. Trending Position
{trendingRank <= 10 && (
  <Badge className="bg-gradient-to-r from-orange-500 to-red-500">
    🔥 Trending #{trendingRank}
  </Badge>
)}

// 5. Holders Milestone
{holders === 100 && (
  <Confetti />
  <Toast>🎉 ¡100 holders alcanzados!</Toast>
)}
```

### 3.2 Social Proof Elements

```tsx
// Elementos de prueba social

// 1. Live Holder Count
<div className="flex items-center gap-2">
  <div className="flex -space-x-2">
    {topHolders.slice(0, 5).map(holder => (
      <Avatar key={holder.address} src={holder.avatar} className="w-6 h-6 border-2 border-background" />
    ))}
  </div>
  <span className="text-sm">
    +{holders - 5} más tienen este token
  </span>
</div>

// 2. Recent Trades Counter
<div className="text-center p-4 bg-muted rounded-lg">
  <AnimatedNumber value={tradesLast24h} className="text-3xl font-bold" />
  <p className="text-sm text-muted">trades en 24h</p>
</div>

// 3. Top Traders Badge
{isTopTrader && (
  <Badge variant="gold" className="gap-1">
    <TrophyIcon className="w-3 h-3" />
    Top Trader #{rank}
  </Badge>
)}

// 4. Creator Earnings Display
<div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg">
  <span>Creador ganó en fees:</span>
  <span className="font-bold text-green-500">
    +{formatNumber(creatorEarnings)} XLM
  </span>
</div>
```

### 3.3 Gamification System

```tsx
// Sistema de Gamificación

// 1. Achievement Badges
const achievements = [
  { id: 'first_token', name: 'Primer Token', icon: '🎯', description: 'Crea tu primer token' },
  { id: 'diamond_hands', name: 'Diamond Hands', icon: '💎', description: 'Hold por 7 días' },
  { id: 'whale', name: 'Whale', icon: '🐋', description: 'Trade más de 1000 XLM' },
  { id: 'early_bird', name: 'Early Bird', icon: '🐦', description: 'Compra en los primeros 100' },
  { id: 'graduate', name: 'Graduado', icon: '🎓', description: 'Tu token graduó a DEX' },
];

<AchievementPanel>
  {achievements.map(achievement => (
    <AchievementCard
      key={achievement.id}
      unlocked={userAchievements.includes(achievement.id)}
      {...achievement}
    />
  ))}
</AchievementPanel>

// 2. Leaderboard
<Leaderboard>
  <Tabs defaultValue="traders">
    <TabsList>
      <TabsTrigger value="traders">🏆 Top Traders</TabsTrigger>
      <TabsTrigger value="creators">⭐ Top Creators</TabsTrigger>
      <TabsTrigger value="tokens">📈 Top Tokens</TabsTrigger>
    </TabsList>

    <TabsContent value="traders">
      {topTraders.map((trader, index) => (
        <LeaderboardRow
          key={trader.address}
          rank={index + 1}
          address={trader.address}
          profit={trader.profit}
          trades={trader.trades}
          medal={index < 3 ? ['🥇', '🥈', '🥉'][index] : null}
        />
      ))}
    </TabsContent>
  </Tabs>
</Leaderboard>

// 3. Daily Streaks
<StreakCounter>
  <div className="flex items-center gap-2">
    <FlameIcon className={cn(
      "w-6 h-6",
      streak > 0 ? "text-orange-500" : "text-muted"
    )} />
    <div>
      <p className="font-bold">{streak} días</p>
      <p className="text-xs text-muted">Racha de trading</p>
    </div>
  </div>
  <div className="flex gap-1 mt-2">
    {[...Array(7)].map((_, i) => (
      <div
        key={i}
        className={cn(
          "w-6 h-6 rounded-full flex items-center justify-center text-xs",
          i < streak ? "bg-orange-500 text-white" : "bg-muted"
        )}
      >
        {i < streak ? "🔥" : (i + 1)}
      </div>
    ))}
  </div>
</StreakCounter>
```

---

## 4. FEEDBACK SENSORIAL

### 4.1 Sound Effects (use-sound)

```tsx
// hooks/useTradingSounds.ts
import useSound from 'use-sound';

export function useTradingSounds() {
  const [playBuy] = useSound('/sounds/buy-success.mp3', { volume: 0.5 });
  const [playSell] = useSound('/sounds/sell-success.mp3', { volume: 0.5 });
  const [playNotification] = useSound('/sounds/notification.mp3', { volume: 0.3 });
  const [playMilestone] = useSound('/sounds/milestone.mp3', { volume: 0.7 });
  const [playError] = useSound('/sounds/error.mp3', { volume: 0.4 });

  return {
    playBuy,       // Ka-ching! sonido de compra exitosa
    playSell,      // Swoosh sonido de venta
    playNotification, // Ping suave para nuevos trades
    playMilestone, // Fanfare para logros
    playError,     // Boop para errores
  };
}

// Uso en componente
function TradingWidget() {
  const { playBuy, playError } = useTradingSounds();
  const { soundEnabled } = useSettings();

  const handleBuy = async () => {
    try {
      await executeBuy();
      if (soundEnabled) playBuy();
      // + animación de confetti
    } catch (error) {
      if (soundEnabled) playError();
    }
  };
}
```

### 4.2 Haptic Feedback (Mobile)

```tsx
// hooks/useHaptics.ts
export function useHaptics() {
  const vibrate = (pattern: number | number[]) => {
    if ('vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  };

  return {
    lightTap: () => vibrate(10),      // Tap suave
    mediumTap: () => vibrate(20),     // Tap medio
    success: () => vibrate([10, 50, 10]), // Éxito
    error: () => vibrate([50, 30, 50]),   // Error
    celebration: () => vibrate([10, 20, 10, 20, 10, 50, 100]), // Celebración
  };
}
```

### 4.3 Animaciones Premium (Framer Motion)

```tsx
// Animaciones para diferentes estados

// 1. Entrada de nuevo token
const tokenCardVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.3, ease: "easeOut" }
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.2 }
  }
};

// 2. Precio cambiando
const priceChangeVariants = {
  increase: {
    color: "#22c55e",
    scale: [1, 1.1, 1],
    transition: { duration: 0.3 }
  },
  decrease: {
    color: "#ef4444",
    scale: [1, 0.95, 1],
    transition: { duration: 0.3 }
  }
};

// 3. Botón de compra
const buyButtonVariants = {
  idle: { scale: 1 },
  hover: { scale: 1.02 },
  tap: { scale: 0.98 },
  loading: {
    scale: [1, 1.02, 1],
    transition: { repeat: Infinity, duration: 1 }
  },
  success: {
    scale: [1, 1.1, 1],
    backgroundColor: ["#22c55e", "#22c55e", "initial"],
    transition: { duration: 0.5 }
  }
};

// 4. Confetti en éxito
import confetti from 'canvas-confetti';

const celebrateSuccess = () => {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#fa9427', '#247bca', '#22c55e']
  });
};
```

---

## 5. ARQUITECTURA TÉCNICA PARA ESCALA

### 5.1 WebSocket + Redis Pub/Sub

```
┌─────────────────────────────────────────────────────────────────┐
│                    ARQUITECTURA REAL-TIME                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐       │
│  │   Client    │     │   Client    │     │   Client    │       │
│  │   (React)   │     │   (React)   │     │   (React)   │       │
│  └──────┬──────┘     └──────┬──────┘     └──────┬──────┘       │
│         │                   │                   │               │
│         │ WebSocket         │ WebSocket         │ WebSocket     │
│         │                   │                   │               │
│  ┌──────▼──────┐     ┌──────▼──────┐     ┌──────▼──────┐       │
│  │  WS Server  │     │  WS Server  │     │  WS Server  │       │
│  │  Instance 1 │     │  Instance 2 │     │  Instance N │       │
│  └──────┬──────┘     └──────┬──────┘     └──────┬──────┘       │
│         │                   │                   │               │
│         └───────────────────┼───────────────────┘               │
│                             │                                   │
│                    ┌────────▼────────┐                          │
│                    │  Redis Pub/Sub  │                          │
│                    │  (Message Broker)│                          │
│                    └────────┬────────┘                          │
│                             │                                   │
│              ┌──────────────┼──────────────┐                    │
│              │              │              │                    │
│       ┌──────▼──────┐ ┌─────▼─────┐ ┌─────▼─────┐              │
│       │  Indexer    │ │  API      │ │  Stellar  │              │
│       │  Service    │ │  Gateway  │ │  Watcher  │              │
│       └─────────────┘ └───────────┘ └───────────┘              │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 5.2 Implementación del WebSocket Server

```typescript
// ws-server/index.ts
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createClient } from 'redis';

const httpServer = createServer();
const io = new Server(httpServer, {
  cors: { origin: "*" },
  transports: ['websocket', 'polling']
});

// Redis clients
const pubClient = createClient({ url: process.env.REDIS_URL });
const subClient = pubClient.duplicate();

await pubClient.connect();
await subClient.connect();

// Channels
const CHANNELS = {
  NEW_TOKENS: 'new_tokens',
  TRADES: 'trades',
  PRICE_UPDATES: 'price_updates',
  GRADUATIONS: 'graduations',
};

// Subscribe to Redis channels
await subClient.subscribe(Object.values(CHANNELS), (message, channel) => {
  const data = JSON.parse(message);

  switch (channel) {
    case CHANNELS.NEW_TOKENS:
      io.emit('token:new', data);
      break;
    case CHANNELS.TRADES:
      io.to(`token:${data.tokenAddress}`).emit('trade:new', data);
      io.emit('activity:new', data);
      break;
    case CHANNELS.PRICE_UPDATES:
      io.to(`token:${data.tokenAddress}`).emit('price:update', data);
      break;
    case CHANNELS.GRADUATIONS:
      io.emit('token:graduated', data);
      break;
  }
});

// Client connection handling
io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Join token-specific room
  socket.on('subscribe:token', (tokenAddress) => {
    socket.join(`token:${tokenAddress}`);
  });

  socket.on('unsubscribe:token', (tokenAddress) => {
    socket.leave(`token:${tokenAddress}`);
  });

  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

httpServer.listen(4002, () => {
  console.log('WebSocket server running on port 4002');
});
```

### 5.3 Frontend WebSocket Hook

```typescript
// hooks/useWebSocket.ts
import { useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';

let socket: Socket | null = null;

export function useWebSocket() {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_WS_URL!, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 10,
      });
    }

    // Global listeners
    socket.on('token:new', (data) => {
      queryClient.invalidateQueries(['tokens']);
      // Trigger notification
    });

    socket.on('activity:new', (data) => {
      queryClient.setQueryData(['activity'], (old: any[]) =>
        [data, ...(old || [])].slice(0, 50)
      );
    });

    socket.on('token:graduated', (data) => {
      queryClient.invalidateQueries(['token', data.tokenAddress]);
      // Trigger celebration
    });

    return () => {
      // Cleanup on unmount
    };
  }, [queryClient]);

  const subscribeToToken = useCallback((tokenAddress: string) => {
    socket?.emit('subscribe:token', tokenAddress);

    socket?.on('trade:new', (data) => {
      queryClient.setQueryData(['token', tokenAddress, 'trades'], (old: any[]) =>
        [data, ...(old || [])].slice(0, 100)
      );
    });

    socket?.on('price:update', (data) => {
      queryClient.setQueryData(['token', tokenAddress], (old: any) => ({
        ...old,
        price: data.price,
        change24h: data.change24h,
      }));
    });
  }, [queryClient]);

  const unsubscribeFromToken = useCallback((tokenAddress: string) => {
    socket?.emit('unsubscribe:token', tokenAddress);
    socket?.off('trade:new');
    socket?.off('price:update');
  }, []);

  return { subscribeToToken, unsubscribeFromToken };
}
```

---

## 6. OPTIMIZACIONES DE RENDIMIENTO

### 6.1 Virtualización de Listas

```tsx
// Para listas largas de tokens
import { useVirtualizer } from '@tanstack/react-virtual';

function TokenList({ tokens }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: tokens.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 120, // altura estimada del card
    overscan: 5,
  });

  return (
    <div ref={parentRef} className="h-[600px] overflow-auto">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <TokenCard token={tokens[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

### 6.2 Image Optimization

```tsx
// next.config.js
module.exports = {
  images: {
    domains: ['ipfs.io', 'cloudflare-ipfs.com', 'gateway.pinata.cloud'],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
  },
};

// Componente de imagen optimizada
function TokenImage({ src, alt, size = 'md' }) {
  const sizes = {
    sm: 32,
    md: 48,
    lg: 64,
    xl: 96,
  };

  return (
    <Image
      src={src || '/placeholder-token.svg'}
      alt={alt}
      width={sizes[size]}
      height={sizes[size]}
      className="rounded-full"
      placeholder="blur"
      blurDataURL="/placeholder-blur.svg"
      loading="lazy"
    />
  );
}
```

### 6.3 Caching Strategy

```typescript
// lib/query-client.ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 30, // 30 segundos
      cacheTime: 1000 * 60 * 5, // 5 minutos
      refetchOnWindowFocus: false,
      retry: 2,
    },
  },
});

// Prefetch de tokens trending
export async function prefetchTrendingTokens() {
  await queryClient.prefetchQuery({
    queryKey: ['tokens', 'trending'],
    queryFn: fetchTrendingTokens,
    staleTime: 1000 * 60, // 1 minuto
  });
}
```

---

## 7. CHECKLIST DE IMPLEMENTACIÓN

### Fase 1: Core UX (Semana 1-2)
- [ ] Rediseño del flujo de creación de token (3 pasos máximo)
- [ ] Nuevo Token Card con todas las métricas
- [ ] Trading Widget con quick-buy buttons
- [ ] Mobile-first responsive layout
- [ ] Bottom navigation en mobile

### Fase 2: Real-Time Features (Semana 3)
- [ ] WebSocket server con Redis Pub/Sub
- [ ] Live activity feed
- [ ] Price updates en tiempo real
- [ ] Notifications de nuevos tokens

### Fase 3: Gamification (Semana 4)
- [ ] Sistema de achievements/badges
- [ ] Leaderboard (traders, creators, tokens)
- [ ] Daily streaks
- [ ] Creator rewards display

### Fase 4: Polish & Feedback (Semana 5)
- [ ] Sound effects (use-sound)
- [ ] Haptic feedback (mobile)
- [ ] Animaciones con Framer Motion
- [ ] Confetti en milestones
- [ ] Toast notifications

### Fase 5: Performance (Semana 6)
- [ ] Virtualización de listas
- [ ] Image optimization
- [ ] Code splitting
- [ ] Service worker para offline
- [ ] Load testing (100k users)

---

## 8. MÉTRICAS DE ÉXITO

| Métrica | Objetivo | Cómo Medir |
|---------|----------|------------|
| Time to First Token | < 30 segundos | Analytics: tiempo desde clic "Crear" hasta confirmación |
| Bounce Rate | < 30% | Google Analytics |
| Session Duration | > 5 minutos | Analytics |
| Trades per User | > 3/día | Backend metrics |
| Return Rate (D7) | > 40% | Cohort analysis |
| Mobile Usage | > 60% | Device analytics |
| Feature Adoption | > 70% usan quick-buy | Feature flags |

---

## RECURSOS Y REFERENCIAS

### Open Source Clones
- [dappuniversity/fun-pump](https://github.com/dappuniversity/fun-pump) - Next.js + Hardhat
- [m8s-lab/pump-fun-frontend](https://github.com/m8s-lab/pump-fun-frontend) - TypeScript + Tailwind
- [relevant-community/bonding-curve-ui](https://github.com/relevant-community/bonding-curve-ui) - React component

### Librerías Recomendadas
- **Animaciones**: [Motion (Framer Motion)](https://motion.dev/)
- **Sonido**: [use-sound](https://github.com/joshwcomeau/use-sound)
- **Charts**: [Lightweight Charts](https://tradingview.github.io/lightweight-charts/)
- **Virtualización**: [@tanstack/react-virtual](https://tanstack.com/virtual)
- **WebSocket**: [socket.io](https://socket.io/)
- **Confetti**: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)

### Artículos de Referencia
- [Scaling WebSockets with Redis](https://ably.com/blog/scaling-pub-sub-with-websockets-and-redis)
- [100k Concurrent WebSocket Users](https://medium.com/@ylomov/the-challenge-of-100k-concurrent-websocket-users-and-how-to-solve-it-393542230da4)
- [Gamification in UX Design](https://dodonut.com/blog/the-power-of-gamification-in-ux-design/)
- [Crypto UX Best Practices](https://pageflows.com/resources/crypto-ui-ux-design/)

---

*Documento creado para Astro Launchpad - Versión 1.0*
