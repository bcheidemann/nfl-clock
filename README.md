# NFL Clock

<img width="700" height="467" alt="Frame 2" src="https://github.com/user-attachments/assets/fcea3ec2-1e00-443c-ba7e-76c991b1e753" />

NFL Clock is a hobby project I developed to help keep track of when the next NFL game is on. It's designed to be embeddable in a low power microcomputer, but can also be viewed online at [nflclock.com](https://nflclock.com) (though the alarm clock feature only works with the native wrapper due to browser limitations).

> [!NOTE]
> NFL Clock is an unofficial, fan-made website and is not affiliated with, endorsed by, or connected to the National Football League (NFL) or any of its teams. All team names, logos, and trademarks are property of their respective owners. This website is provided for informational and entertainment purposes only under fair use principles.

## Weekly games

Visit `/games/<season>/<week>` for the weekly schedule and team DVOA. The default
`DVOA_SOURCE=ftn` uses the latest FTN rankings snapshot for each season. FTN
provides one snapshot per season, so the page labels the week covered by the
ratings. Use `DVOA_SOURCE=mock npm run dev` for deterministic test ratings.
