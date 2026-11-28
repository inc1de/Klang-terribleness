KCC ?= ./kcc
SOURCE ?= examples/hello.k
OUTPUT ?= hello

.PHONY: all

all:
	$(KCC) $(SOURCE) -o $(OUTPUT)
