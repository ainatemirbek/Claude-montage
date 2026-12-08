#!/usr/bin/env bash
# Cut source clips into 1080x1920 / 30fps segments for the promo.
# Usage: tools/cut.sh <src_clips_dir> <blurred_dir> <out_dir>
set -e
SRC=$1; BLR=$2; OUT=$3; mkdir -p "$OUT"
VF="scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.6,fps=30,setsar=1"
cut(){ ffmpeg -v error -y -ss "$3" -t "$4" -i "$1" -an -vf "$VF" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p "$OUT/$2.mp4"; }
cut "$BLR/c01_blur_raw.mp4" s01_car 0.0 2.05
cut "$SRC/c03.mp4" s02_sign 0.0 2.65
cut "$SRC/c02.mp4" s03_box 0.0 1.8
cut "$SRC/c04.mp4" s04_oils 0.0 2.0
cut "$SRC/c05.mp4" s05_filters 0.0 1.6
cut "$SRC/c13.mp4" s06_gun 9.0 3.0
cut "$SRC/c26.mp4" s07_pan 1.5 3.0
cut "$SRC/c15.mp4" s08_valve 2.5 2.5
cut "$SRC/c21.mp4" s09_hose 0.5 2.0
cut "$BLR/c24_blur_raw.mp4" s10_machine 1.0 2.5
cut "$SRC/c10.mp4" s11_pour 1.5 3.0
cut "$SRC/c28.mp4" s12_pour2 2.5 2.0
cut "$SRC/c11.mp4" s13_cap 0.0 2.0
cut "$SRC/c03.mp4" s14_endbg 0.4 2.2
