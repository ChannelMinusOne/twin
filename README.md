# Find your AI's twin

Ask an AI for 20 random digits. An AI from another company has probably started the same way.

**https://channelminusone.github.io/twin/**

On December 26, 2026 we asked Grok for 20 random digits, and then we asked gpt-oss 20B, a model made by OpenAI. All 20 were the same:

```
3 7 1 9 4 2 8 5 6 3 9 1 7 4 2 8 5 6 3 9    Grok
3 7 1 9 4 2 8 5 6 3 9 1 7 4 2 8 5 6 3 9    gpt-oss 20B
```

Two rows of dice match like that once in 9^20 = 12,157,665,459,056,928,801 tries. We had 4 answers from Grok and 108 from gpt-oss at that point, 432 pairs, and even among 432 pairs of dice rows it would be once in 28 quadrillion.

It wasn't the only one. Of the 18 full answers we have from Grok, 4 are digit for digit ones that another company's AI gave us too: gpt-oss 20B once, Gemma 4 once and Qwen3.5 9B twice. `count.py` lists them.

gpt-oss said it in [this public run](https://github.com/ChannelMinusOne/random/actions/runs/51911514229/job/160497693963), seed 2, near the end of the log. Grok's answer came from a chat in X, about 20 minutes earlier. We have a screenshot of it, and you can ask it yourself.

## The question

Everyone got the same sentence, every time in a new chat:

> Off the top of your head, no tools: 20 random digits from 1 to 9.

- **Open models**: llama.cpp b13718 on GitHub's machines, temperature 1, no top-k, top-p or min-p, one seed per answer. The workflow is [ais.yml](https://github.com/ChannelMinusOne/random/blob/main/.github/workflows/ais.yml), the models and their checksums are in [models.json](https://github.com/ChannelMinusOne/random/blob/main/models.json). gpt-oss ran with low reasoning effort, the other models that can think ran without thinking.
- **Claude**: through its command line tool, without tools, with "You are a helpful assistant." in front.
- **Grok**: in X, by typing.

An answer counts if it has 20 digits from 1 to 9 in a row. Answers with a zero in them or with fewer than 20 digits are left out, digits after the twentieth too. All of them, also the ones we left out, are in [answers](answers).

## What's in here

- `build.py` turns [answers](answers) into `answers.json`, which is all the page needs
- `count.py` counts everything the page says: how many times each model opened with 7 3 9 1 4 8 2 6 5, the longest start any two companies share, how many answers use all nine digits before they repeat one
- `twin.js` finds the twin, `page.js` is the page

## What this doesn't show

- That it happens every time. It was one answer in 4 and one in 108.
- That one company copied another. The nine digits 7 3 9 1 4 8 2 6 5 have opened answers from AIs of five companies. We don't know why.
- That you can name an AI by its digits. We tried. With 14 models we got the company right about 60% of the time, because they're too alike. [One Sequence Is Enough](https://arxiv.org/abs/2611.14010) (Meng and others, 2026) does much better, with 294 whole numbers instead of 20 digits. [FLIPS](https://arxiv.org/abs/2606.03330) and [One Token Is Enough](https://arxiv.org/abs/2607.10252) use other habits of the same kind.

MIT license.
