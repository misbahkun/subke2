const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const CopyPlugin = require('copy-webpack-plugin');
const { InjectManifest } = require('workbox-webpack-plugin');

const isProduction = process.env.NODE_ENV === 'production';

module.exports = {
  mode: isProduction ? 'production' : 'development',
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: 'bundle.[contenthash].js',
    clean: true,
    publicPath: '/',
  },
  module: {
    rules: [
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/i,
        type: 'asset/resource',
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      inject: 'body',
      meta: {
        viewport: 'width=device-width, initial-scale=1',
        'theme-color': '#000000',
      },
    }),

    // ✅ Tambahan penting: salin folder public ke dist
    new CopyPlugin({
      patterns: [
        {
          from: 'public', // salin semua isi folder public
          to: '.',        // ke root output (dist/)
          noErrorOnMissing: true,
        },
        {
          from: 'src',
          to: '',
          globOptions: {
            ignore: [
              '**/*.js',
              '**/*.css',
              '**/index.html',
              '**/service-worker.js',
              '**/manifest.json',
            ],
          },
          noErrorOnMissing: true,
        },
      ],
    }),

    ...(isProduction
      ? [
        new InjectManifest({
          swSrc: './public/service-worker.js',
          swDest: 'service-worker.js',
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          include: [/\.html$/, /\.js$/, /\.css$/, /\.png$/, /\.jpe?g$/, /\.gif$/, /\.svg$/],
          exclude: [/\.map$/, /asset-manifest\.json$/],
        }),
      ]
      : []),
  ],
  devServer: {
    static: path.resolve(__dirname, 'dist'),
    port: 9000,
    client: {
      overlay: {
        errors: true,
        warnings: true,
      },
    },
  },
  devtool: 'source-map',
  resolve: {
    extensions: ['.js', '.json'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
};
