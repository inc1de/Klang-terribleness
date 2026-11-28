$unpack-> <Safe>;
$unpack-> <kterm.kl>;
$entry-> <main>;

init::exec main[safe::nul] -> i64 {
    term_clear[nul];

    term_bold["K Terminal Library — kterm.kl"];
    printf["\n"];

    term_red["  [ERROR]   Something went wrong"];
    term_green["  [OK]     All systems go"];
    term_yellow["  [WARN]   Low disk space"];
    term_blue["  [INFO]   Loading modules..."];
    term_cyan["  [DEBUG]  ptr = 0x7fff1234"];

    printf["\n"];
    printf["%sBold%s  ", TERM_BOLD, TERM_RESET];
    printf["%sItalic%s  ", TERM_ITALIC, TERM_RESET];
    printf["%sUnderline%s  ", TERM_UNDERLINE, TERM_RESET];
    printf["%sDim%s  ", TERM_DIM, TERM_RESET];
    printf["%sStrike%s\n", TERM_STRIKE, TERM_RESET];

    printf["\nProgress: "];
    term_progress[30, 7, 10];
    printf["\n"];

    printf["\nDone!\n"];
    ret 0;
}
