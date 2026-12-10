# The Stolen MiG-25 (9:16 Short, Arctic Glass). Frame 1: MiG-25 skimming the waves at night + text hook.
from shotlib import *
D = 'night'
J = lambda **k: dict(model='mig25', **k)
SEA = lambda **k: dict(tpl='sea', mood=D, wl=0.62, **k)

# 1. HOOK (0.0): jet low over the waves at night, hook text fully visible on frame 0
shot(0.0, 'HOOK: MiG-25 skimming the waves at night', SEA(sr=J(x=0.42, x1=0.62, y=0.5, y1=0.48, s=0.9, burner=1), speed=True, cam=dict(z=[1.08, 1.0]), ov=[
    dict(k='label', text='HE STOLE A', at=-1, y=0.11, size=100, color='cream', font='title'),
    dict(k='label', text='SECRET SOVIET JET', at=-1, y=0.185, size=84, color='warn', font='title'),
    dict(k='badge', text='1976', at=-1, x=0.84, y=0.62, size=64),
    dict(k='label', text='...TO JAPAN', at='japan', y=0.28, size=80, color='gold', font='title')]),
    [(0.0, 'whoosh', -6), (0.1, 'riser', -12), (2.4, 'whoosh', -9)], 'wind')

# 2. The jet was the MiG-25
shot(cut('the', 5.3), 'The MiG-25 Foxbat, blueprint', dict(tpl='bp', items=[
    dict(k='sr71', model='mig25', x=0.52, y=0.42, s=0.95, at=0),
    dict(k='text', s='MIG-25', x=0.5, y=0.13, at='mig', size=110, color='gold', font='title'),
    dict(k='text', s='"FOXBAT"', x=0.5, y=0.2, at='twenty-five', size=56, color='accent'),
    dict(k='text', s='TOP SECRET', x=0.5, y=0.62, at=0.2, size=60, color='warn', font='title')]),
    [(0.1, 'shimmer', -10), (0.8, 'pop', -12)])

# 3. Tracked near Mach 3, terrified the West
shot(cut('western'), 'Western radar tracks it near Mach 3', dict(tpl='sky', mood=D, noMoon=True, deckY=1.1, sr=J(x=0.3, x1=0.62, y=0.44, y1=0.42, s=0.85, burner=1), speed=True, dots=80, dotSpeed=2600, cam=dict(z=[1.0, 1.08]), ov=[
    dict(k='label', text='WESTERN RADAR:', at='radar', y=0.11, size=56, color='cream'), dict(k='label', text='NEAR MACH 3', at='mach', y=0.18, size=120, color='gold', font='title'),
    dict(k='label', text='THE WEST WAS TERRIFIED', at='terrified', y=0.66, size=60, color='warn', font='title')]),
    [(0.3, 'blip', -10), (1.3, 'riser', -10), (1.6, 'whoosh', -6), (2.7, 'stinger', -10)], 'wind')

# 4. "Super-fighter" -> F-15
shot(cut('some'), 'A super-fighter? America builds the F-15', dict(tpl='card', ov=[
    dict(k='label', text='A "SUPER-FIGHTER"', at='super-fighter', y=0.32, size=96, color='gold', font='title'),
    dict(k='label', text='AMERICA RESPONDS:', at='america', y=0.45, size=56, color='cream'),
    dict(k='label', text='THE F-15', at='fifteen', y=0.54, size=140, color='accent', font='title')]),
    [(0.7, 'stinger', -8), (3.5, 'impact', -8)])

# 5. September 6, 1976: Lt. Viktor Belenko
shot(cut('september'), 'Lt. Viktor Belenko, Soviet pilot', dict(tpl='face', who='BELENKO', bg='dark', expr='neutral', dx=0, ov=[
    dict(k='label', text='SEPTEMBER 6, 1976', at=0, y=0.12, size=72, color='cream', font='title'),
    dict(k='label', text='LT. VIKTOR BELENKO', at='lieutenant', y=0.2, size=70, color='gold', font='title'),
    dict(k='label', text='SOVIET FIGHTER PILOT', at='belenko', y=0.255, size=44, color='accent')]),
    [(0.1, 'ding', -10), (2.4, 'pop', -12)], 'hum')

# 6. Takes off on a "training flight"
shot(cut('takes'), 'Takeoff on a routine training flight', dict(tpl='runway', mood=D, jet='mig25', jetBurner=1, roll=0, lift='looks', x=0.42, s=1.0, cam=dict(z=[1.0, 1.05]), ov=[
    dict(k='label', text='A "TRAINING FLIGHT"', at='training', y=0.14, size=78, color='cream', font='title')]),
    [(0.0, 'powerup', -8), (0.5, 'whoosh', -6)], 'wind')

# 7. Drops low over the waves, below the radar, races east
shot(cut('then'), 'Drops to just above the waves, below the radar', SEA(sr=J(x=0.25, x1=0.65, y=0.3, y1=0.5, s=0.8, burner=1, pitch=-0.04), speed=True, cam=dict(z=[1.0, 1.08]), ov=[
    dict(k='label', text='DROPS LOW', at='drops', y=0.12, size=100, color='gold', font='title'),
    dict(k='label', text='BELOW THE RADAR', at='below', y=0.2, size=72, color='warn', font='title'),
    dict(k='label', text='RACING EAST', at='races', y=0.68, size=64, color='accent', font='title')]),
    [(0.4, 'whoosh', -6), (2.8, 'blip', -12), (3.9, 'whoosh', -8)], 'wind')

# 8. Map: base -> Hakodate, fuel running out
shot(cut('nearly'), 'Map: across the Sea of Japan to Hakodate, fuel nearly gone', dict(tpl='bp', items=[
    dict(k='line', pts=[[0.0, 0.52], [0.12, 0.42], [0.22, 0.34], [0.34, 0.24], [0.48, 0.14], [0.6, 0.04]], at=0, w=4, color='text'),
    dict(k='text', s='USSR', x=0.18, y=0.2, at=0, size=60, color='text', font='title'),
    dict(k='line', pts=[[0.7, 0.98], [0.66, 0.78], [0.7, 0.64], [0.78, 0.52], [0.9, 0.44], [1.0, 0.4]], at=0, w=4, color='text'),
    dict(k='text', s='JAPAN', x=0.86, y=0.62, at=0, size=60, color='text', font='title'),
    dict(k='text', s='SEA OF JAPAN', x=0.4, y=0.6, at=0, size=40, color='accent'),
    dict(k='path', pts=[[0.2, 0.37], [0.4, 0.43], [0.58, 0.5], [0.71, 0.56]], at=0.1, over=3.0, color='gold', w=6, dashed=True),
    dict(k='sr71', model='mig25', x=0.2, x1=0.71, y=0.37, y1=0.56, s=0.14, pitch=-0.35, burner=1, at=0.1, over=3.0),
    dict(k='text', s='HAKODATE', x=0.6, y=0.66, at='hakodate', size=50, color='gold', font='title'),
    dict(k='text', s='FUEL', x=0.2, y=0.7, at=0, size=44, color='warn'),
    dict(k='bar', x=0.3, y=0.7, w=0.5, f0=0.3, f=0.04, at=0, over=3.2, color='warn')],
    ov=[dict(k='mark', x=0.71, y=0.56, at='hakodate', color='gold')]),
    [(0.2, 'whoosh', -12), (1.3, 'blip', -10), (3.1, 'ding', -8)])

# 9. Overshoots the runway
shot(cut('overshoots'), 'Slams down, overshoots the runway', dict(tpl='runway', mood=D, jet='mig25', land=0.25, stop=1.3, x=0.5, s=1.0, cam=dict(z=[1.05, 1.12]), ov=[
    dict(k='label', text='OVERSHOOTS', at=0.2, y=0.13, size=110, color='warn', font='title'),
    dict(k='label', text='THE RUNWAY', at=0.4, y=0.21, size=80, color='cream', font='title')]),
    [(0.25, 'impact', -4), (0.3, 'hit', -6)], 'wind')

# 10. Asks for asylum in America
shot(cut('asks'), 'Belenko asks for asylum in America', dict(tpl='face', who='BELENKO', bg='dark', expr='smile', dx=0, ov=[
    dict(k='label', text='ASYLUM', at='asylum', y=0.13, size=130, color='gold', font='title'),
    dict(k='label', text='IN AMERICA', at='america', y=0.22, size=80, color='cream', font='title')]),
    [(0.5, 'stinger', -8)], 'hum')

# 11. The West gets to look inside
shot(cut('for', 35.8), 'For the first time, the West looks inside', dict(tpl='bp', items=[
    dict(k='sr71', model='mig25', x=0.52, y=0.44, s=0.95, at=0),
    dict(k='text', s='FOR THE FIRST TIME', x=0.5, y=0.13, at=0, size=74, color='gold', font='title'),
    dict(k='text', s='THE WEST LOOKS INSIDE', x=0.5, y=0.66, at='look', size=56, color='accent')],
    ov=[dict(k='mark', x=0.6, y=0.42, at='look', color='accent'), dict(k='mark', x=0.36, y=0.41, at='inside', color='accent')]),
    [(0.2, 'shimmer', -10), (2.0, 'pop', -12), (2.2, 'pop', -12)])

# 12. Not what anyone expected
shot(cut('and', 39), "The super-fighter isn't what anyone expected", dict(tpl='card', ov=[
    dict(k='label', text='THE "SUPER-FIGHTER"', at=0.1, y=0.34, size=84, color='cream', font='title'),
    dict(k='label', text='WAS NOT WHAT', at='what', y=0.44, size=96, color='gold', font='title'),
    dict(k='label', text='ANYONE EXPECTED', at='anyone', y=0.52, size=96, color='gold', font='title'),
    dict(k='qmark', at='expected', x=0.5, y=0.67, size=200, color='accent')]),
    [(0.1, 'stinger', -8)])

# 13. Heavy steel, welded by hand
shot(cut("it's", 42), 'Heavy steel, welded by hand', dict(tpl='bp', items=[
    dict(k='sr71', model='mig25', x=0.52, y=0.42, s=0.95, at=0),
    dict(k='text', s='MOSTLY HEAVY STEEL', x=0.5, y=0.13, at='steel', size=78, color='gold', font='title'),
    dict(k='text', s='WELDED BY HAND', x=0.5, y=0.64, at='welded', size=64, color='warn', font='title')],
    ov=[dict(k='mark', x=0.42, y=0.42, at='welded', color='warn'), dict(k='mark', x=0.62, y=0.4, at=3.0, color='warn')]),
    [(1.3, 'impact', -10), (2.6, 'hit', -10), (3.2, 'hit', -12)])

# 14. Radar on vacuum tubes
shot(cut('its', 46), 'Radar runs on vacuum tubes, like an old TV', dict(tpl='bp', items=[
    dict(k='icon', name='bulb', x=0.5, y=0.42, r=150, at='vacuum', color='gold'),
    dict(k='text', s='ITS RADAR', x=0.5, y=0.13, at=0, size=70, color='cream', font='title'),
    dict(k='text', s='VACUUM TUBES', x=0.5, y=0.2, at='vacuum', size=96, color='gold', font='title'),
    dict(k='text', s='LIKE AN OLD TV', x=0.5, y=0.68, at='old', size=60, color='accent', font='title')]),
    [(1.0, 'pop', -8), (1.1, 'hum', -14), (2.2, 'glitch', -12)])

# 15. Pushing past the limit wrecks the engines
shot(cut('and', 49.2), 'Pushing past its speed limit tears the engines apart', dict(tpl='sky', mood=D, noMoon=True, deckY=1.1, sr=J(x=0.35, x1=0.6, y=0.44, y1=0.42, s=0.85, burner=1), heat='limits', speed=True, dots=100, dotSpeed=3200, cam=dict(z=[1.0, 1.12]), ov=[
    dict(k='label', text='PAST THE LIMIT', at='pushing', y=0.13, size=96, color='gold', font='title'),
    dict(k='label', text='ENGINES TORN APART', at='tearing', y=0.66, size=72, color='warn', font='title'),
    dict(k='flash', at='apart', color='#ffb070', over=0.35)]),
    [(0.2, 'riser', -8), (1.9, 'glitch', -10), (3.2, 'impact', -6)], 'wind')

# 16. Never a super-fighter. A brute.
shot(cut('it', 53.2), 'Never a super-fighter: a brute', dict(tpl='card', ov=[
    dict(k='label', text='NEVER A', at='never', y=0.3, size=90, color='cream', font='title'),
    dict(k='label', text='SUPER-FIGHTER', at='super-fighter', y=0.39, size=110, color='cream', font='title'),
    dict(k='label', text='A BRUTE', at='brute', y=0.55, size=170, color='warn', font='title'),
    dict(k='flash', at='brute', color='#ffe0a0', over=0.3)]),
    [(0.3, 'pop', -10), (2.2, 'impact', -5)])

# 17. Built to chase bombers fast, not to dogfight
shot(cut('built', 55.9), 'Built to chase bombers in a straight line, not dogfight', dict(tpl='bp', items=[
    dict(k='line', pts=[[0.05, 0.3], [0.95, 0.3]], at=0, w=4, color='gold', dashed=True),
    dict(k='sr71', model='mig25', x=0.12, x1=0.75, y=0.3, y1=0.3, s=0.35, burner=1, at=0, over=1.8),
    dict(k='text', s='CHASE BOMBERS FAST', x=0.5, y=0.13, at='chase', size=72, color='gold', font='title'),
    dict(k='path', pts=[[0.25, 0.48], [0.4, 0.38], [0.58, 0.44], [0.62, 0.56], [0.48, 0.6], [0.38, 0.52], [0.5, 0.42], [0.72, 0.46]], at='not', over=0.8, color='accent', w=5, dashed=True),
    dict(k='x', x=0.5, y=0.5, at='dogfight', r=110),
    dict(k='text', s='NOT TO DOGFIGHT', x=0.5, y=0.66, at='dogfight', size=72, color='warn', font='title')]),
    [(0.1, 'whoosh', -6), (2.0, 'swish', -10), (2.4, 'hit', -8)])

# 18. Crates + the bill (ending)
shot(cut('japan', 59), 'Japan takes it apart, ships it back in crates, sends the bill', dict(tpl='bp', items=[
    dict(k='box', x=0.12, y=0.3, w=0.22, h=0.11, at='apart', label='CRATE', color='gold'),
    dict(k='box', x=0.39, y=0.3, w=0.22, h=0.11, at=1.0, label='CRATE', color='gold'),
    dict(k='box', x=0.66, y=0.3, w=0.22, h=0.11, at=1.2, label='CRATE', color='gold'),
    dict(k='text', s='SHIPPED BACK IN CRATES', x=0.5, y=0.16, at='shipped', size=64, color='cream', font='title'),
    dict(k='paper', x=0.5, y=0.52, w=0.55, h=0.22, at='sent', head='THE BILL', sub='TO: THE SOVIET UNION'),
    dict(k='text', s='...AND SENT THE BILL', x=0.5, y=0.68, at='bill', size=72, color='warn', font='title')]),
    [(0.6, 'hit', -10), (1.0, 'hit', -10), (1.3, 'hit', -10), (2.7, 'swish', -8), (3.6, 'stinger', -6)], 'roomtone')
